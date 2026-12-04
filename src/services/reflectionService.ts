import {
  collection,
  doc,
  getDocs,
  setDoc,
  serverTimestamp,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { OperationType, handleFirestoreError } from '../firebase/error-handler';
import { DailyReflection } from '../types';
import { addDays, getTodayString } from '../utils/dateUtils';

const LOCAL_STORAGE_REFLECTIONS_PREFIX = 'habitflow_reflections_';

function getPastDateStr(daysAgo: number): string {
  return addDays(getTodayString(), -daysAgo);
}

export const INITIAL_DEFAULT_REFLECTIONS = (userId: string): DailyReflection[] => [
  {
    id: getPastDateStr(2),
    userId,
    date: getPastDateStr(2),
    mood: 8,
    energy: 7,
    focus: 9,
    wins: 'Finished the core architectural RFC and cleared 4 blocking dependencies before noon.',
    bottlenecks: 'Context switching between Slack pings in the late afternoon reduced velocity.',
    tomorrowIntent: 'Protect 9:00 AM to 11:30 AM for uninterrupted deep focus on the database layer.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: getPastDateStr(1),
    userId,
    date: getPastDateStr(1),
    mood: 9,
    energy: 8,
    focus: 8,
    wins: 'Maintained strict screen-off bedtime and hit all morning routine milestones with high clarity.',
    bottlenecks: 'Skipped midday mobility stretch; felt slight neck fatigue by 5 PM.',
    tomorrowIntent: 'Incorporate 10-minute walk after lunch and finalize performance metrics dashboard.',
    updatedAt: new Date().toISOString(),
  },
];

export async function fetchReflections(userId: string, isAuthenticated: boolean): Promise<DailyReflection[]> {
  const localKey = LOCAL_STORAGE_REFLECTIONS_PREFIX + userId;
  const cached = localStorage.getItem(localKey);
  let localReflections: DailyReflection[] = cached ? JSON.parse(cached) : [];

  if (localReflections.length === 0) {
    localReflections = INITIAL_DEFAULT_REFLECTIONS(userId);
    localStorage.setItem(localKey, JSON.stringify(localReflections));
  }

  if (!isAuthenticated || !userId || userId.startsWith('guest_')) {
    return localReflections;
  }

  const path = `users/${userId}/reflections`;
  try {
    const reflectionsCol = collection(db, 'users', userId, 'reflections');
    const q = query(reflectionsCol, where('userId', '==', userId));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      for (const r of localReflections) {
        const refDoc = doc(db, 'users', userId, 'reflections', r.date);
        await setDoc(refDoc, {
          userId,
          date: r.date,
          mood: r.mood,
          energy: r.energy,
          focus: r.focus,
          wins: r.wins,
          bottlenecks: r.bottlenecks,
          tomorrowIntent: r.tomorrowIntent,
          updatedAt: serverTimestamp(),
        });
      }
      return localReflections;
    }

    const firestoreReflections: DailyReflection[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        userId: data.userId || userId,
        date: data.date,
        mood: Number(data.mood) || 7,
        energy: Number(data.energy) || 7,
        focus: Number(data.focus) || 7,
        wins: data.wins || '',
        bottlenecks: data.bottlenecks || '',
        tomorrowIntent: data.tomorrowIntent || '',
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : new Date().toISOString(),
      };
    });

    localStorage.setItem(localKey, JSON.stringify(firestoreReflections));
    return firestoreReflections;
  } catch (error) {
    console.warn('Could not list reflections from Firestore, using local fallback:', error);
    try {
      handleFirestoreError(error, OperationType.LIST, path);
    } catch {
      // Continue with localReflections so UI never crashes
    }
    return localReflections;
  }
}

export async function saveReflection(
  reflection: Omit<DailyReflection, 'id' | 'updatedAt'>,
  userId: string,
  isAuthenticated: boolean
): Promise<DailyReflection> {
  const dateId = reflection.date;
  const nowIso = new Date().toISOString();

  const fullReflection: DailyReflection = {
    ...reflection,
    id: dateId,
    userId,
    updatedAt: nowIso,
  };

  const localKey = LOCAL_STORAGE_REFLECTIONS_PREFIX + userId;
  const cached = localStorage.getItem(localKey);
  const list: DailyReflection[] = cached ? JSON.parse(cached) : [];
  const existingIndex = list.findIndex((r) => r.date === dateId);
  if (existingIndex >= 0) {
    list[existingIndex] = fullReflection;
  } else {
    list.push(fullReflection);
  }
  localStorage.setItem(localKey, JSON.stringify(list));

  if (isAuthenticated && userId && !userId.startsWith('guest_')) {
    const path = `users/${userId}/reflections/${dateId}`;
    try {
      const refDoc = doc(db, 'users', userId, 'reflections', dateId);
      await setDoc(refDoc, {
        userId,
        date: fullReflection.date,
        mood: fullReflection.mood,
        energy: fullReflection.energy,
        focus: fullReflection.focus,
        wins: fullReflection.wins,
        bottlenecks: fullReflection.bottlenecks,
        tomorrowIntent: fullReflection.tomorrowIntent,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  return fullReflection;
}
