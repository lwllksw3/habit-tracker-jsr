import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { OperationType, handleFirestoreError } from '../firebase/error-handler';
import { Habit, HabitBlock, HabitFrequency } from '../types';
import { addDays, getTodayString, isWeekendDay } from '../utils/dateUtils';

const LOCAL_STORAGE_HABITS_PREFIX = 'habitflow_habits_';

export function isHabitActiveOnDate(habit: Habit, dateStr: string): boolean {
  if (habit.isSingleDay) {
    const targetDate = habit.singleDate || habit.startDate;
    return targetDate === dateStr;
  }

  if (habit.startDate && dateStr < habit.startDate) {
    return false;
  }
  if (habit.archived) {
    if (!habit.archivedFromDate || dateStr >= habit.archivedFromDate) {
      return false;
    }
  }

  // Check custom repeatDays if specified ([1, 2, 3, 4, 5, 6, 0] where 0 is Sunday)
  if (Array.isArray(habit.repeatDays) && habit.repeatDays.length > 0) {
    const dayOfWeek = new Date(dateStr + 'T12:00:00').getDay();
    return habit.repeatDays.includes(dayOfWeek);
  }

  const weekend = isWeekendDay(dateStr);
  if (habit.frequency === 'weekdays' && weekend) return false;
  if (habit.frequency === 'weekends' && !weekend) return false;
  return true;
}

export function calculateStreak(completedDates: string[], referenceDate: string): number {
  if (!completedDates || completedDates.length === 0) return 0;
  const set = new Set(completedDates);

  const todayStr = referenceDate;
  const yesterdayStr = addDays(todayStr, -1);

  let currentCheck = todayStr;
  if (!set.has(todayStr)) {
    if (!set.has(yesterdayStr)) {
      return 0;
    }
    currentCheck = yesterdayStr;
  }

  let streak = 0;
  while (set.has(currentCheck)) {
    streak++;
    currentCheck = addDays(currentCheck, -1);
  }

  return streak;
}

export const INITIAL_DEFAULT_HABITS = (userId: string): Habit[] => [
  {
    id: 'habit_sunlight',
    userId,
    title: 'Hydration & 15m Morning Sunlight',
    description: 'Drink 500ml of water and get natural light exposure to set circadian rhythm.',
    block: 'morning',
    frequency: 'daily',
    completedDates: [],
    streak: 0,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'habit_priorities',
    userId,
    title: 'Review Day Plan & Set Top 3 Priorities',
    description: 'Audit calendar, identify the single most impactful task before opening chat or email.',
    block: 'morning',
    frequency: 'weekdays',
    completedDates: [],
    streak: 0,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'habit_reading',
    userId,
    title: '25-min Focused Reading / Skill Intake',
    description: 'Read technical books, papers, or strategic industry essays.',
    block: 'morning',
    frequency: 'daily',
    completedDates: [],
    streak: 0,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'habit_deepwork_1',
    userId,
    title: '90-min Deep Focus Execution Block',
    description: 'Zero distractions, notification silence, tackle the highest-leverage objective.',
    block: 'deep_work',
    frequency: 'weekdays',
    completedDates: [],
    streak: 0,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'habit_movement',
    userId,
    title: 'Mid-Day Posture & Mobility Reset',
    description: '10-minute stretch, light walk, and posture calibration.',
    block: 'deep_work',
    frequency: 'daily',
    completedDates: [],
    streak: 0,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'habit_clean_code',
    userId,
    title: 'Architecture & Craftsmanship Check',
    description: 'Refactor messy abstractions, write clean test assertions, verify zero regressions.',
    block: 'deep_work',
    frequency: 'weekdays',
    completedDates: [],
    streak: 0,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'habit_inbox_zero',
    userId,
    title: 'Workstation Reset & Tomorrow Setup',
    description: 'Clear desk surface, close browser tabs, write 1st task for tomorrow morning.',
    block: 'evening',
    frequency: 'weekdays',
    completedDates: [],
    streak: 0,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'habit_digital_sunset',
    userId,
    title: 'Digital Sunset (Screens Off by 10 PM)',
    description: 'Power down blue light screens to protect sleep latency and cognitive recovery.',
    block: 'evening',
    frequency: 'daily',
    completedDates: [],
    streak: 0,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'habit_reflection',
    userId,
    title: 'Daily Reflection & Wins Log',
    description: 'Log daily wins, friction points, and mood ratings in the reflection journal.',
    block: 'evening',
    frequency: 'daily',
    completedDates: [],
    streak: 0,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export async function fetchHabits(userId: string, isAuthenticated: boolean): Promise<Habit[]> {
  const localKey = LOCAL_STORAGE_HABITS_PREFIX + userId;
  const cached = localStorage.getItem(localKey);
  let localHabits: Habit[] = cached ? JSON.parse(cached) : [];

  if (localHabits.length === 0) {
    localHabits = INITIAL_DEFAULT_HABITS(userId);
    localStorage.setItem(localKey, JSON.stringify(localHabits));
  }

  if (!isAuthenticated || !userId || userId.startsWith('guest_')) {
    return localHabits;
  }

  const path = `users/${userId}/habits`;
  try {
    const habitsCol = collection(db, 'users', userId, 'habits');
    const q = query(habitsCol, where('userId', '==', userId));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      // Seed default habits to Firestore for this newly signed in user
      for (const h of localHabits) {
        const habitDoc = doc(db, 'users', userId, 'habits', h.id);
        const payload: Record<string, any> = {
          userId,
          title: h.title,
          block: h.block,
          frequency: h.frequency,
          completedDates: h.completedDates,
          streak: h.streak,
          archived: h.archived,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (h.description) {
          payload.description = h.description;
        }
        await setDoc(habitDoc, payload);
      }
      return localHabits;
    }

    const firestoreHabits: Habit[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        userId: data.userId || userId,
        title: data.title,
        description: data.description || '',
        block: data.block as HabitBlock,
        frequency: data.frequency as HabitFrequency,
        completedDates: Array.isArray(data.completedDates) ? data.completedDates : [],
        streak: Number(data.streak) || 0,
        archived: Boolean(data.archived),
        startDate: data.startDate || (data.createdAt?.toDate ? data.createdAt.toDate().toISOString().split('T')[0] : undefined),
        archivedFromDate: data.archivedFromDate || undefined,
        trackingType: data.trackingType || 'checklist',
        targetValue: typeof data.targetValue === 'number' ? data.targetValue : undefined,
        unit: data.unit || undefined,
        numericProgress: data.numericProgress || {},
        isSingleDay: Boolean(data.isSingleDay),
        singleDate: data.singleDate || undefined,
        repeatDays: Array.isArray(data.repeatDays) ? data.repeatDays : undefined,
        category: data.category || undefined,
        colorSwatch: data.colorSwatch || undefined,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : new Date().toISOString(),
      };
    });

    localStorage.setItem(localKey, JSON.stringify(firestoreHabits));
    return firestoreHabits;
  } catch (error) {
    console.warn('Could not list habits from Firestore, using local fallback:', error);
    try {
      handleFirestoreError(error, OperationType.LIST, path);
    } catch {
      // Return localHabits so UI continues operating seamlessly
    }
    return localHabits;
  }
}

export async function saveHabit(
  habit: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'streak' | 'completedDates'>,
  userId: string,
  isAuthenticated: boolean
): Promise<Habit> {
  const habitId = 'h_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
  const nowIso = new Date().toISOString();

  const newHabit: Habit = {
    ...habit,
    id: habitId,
    userId,
    completedDates: [],
    streak: 0,
    startDate: habit.startDate || getTodayString(),
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const localKey = LOCAL_STORAGE_HABITS_PREFIX + userId;
  const cached = localStorage.getItem(localKey);
  const list: Habit[] = cached ? JSON.parse(cached) : [];
  list.push(newHabit);
  localStorage.setItem(localKey, JSON.stringify(list));

  if (isAuthenticated && userId && !userId.startsWith('guest_')) {
    const path = `users/${userId}/habits/${habitId}`;
    try {
      const habitRef = doc(db, 'users', userId, 'habits', habitId);
      const payload: Record<string, any> = {
        userId,
        title: newHabit.title,
        block: newHabit.block,
        frequency: newHabit.frequency,
        completedDates: [],
        streak: 0,
        archived: newHabit.archived,
        startDate: newHabit.startDate,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (newHabit.description) payload.description = newHabit.description;
      if (newHabit.trackingType) payload.trackingType = newHabit.trackingType;
      if (typeof newHabit.targetValue === 'number') payload.targetValue = newHabit.targetValue;
      if (newHabit.unit) payload.unit = newHabit.unit;
      if (newHabit.numericProgress) payload.numericProgress = newHabit.numericProgress;
      if (typeof newHabit.isSingleDay === 'boolean') payload.isSingleDay = newHabit.isSingleDay;
      if (newHabit.singleDate) payload.singleDate = newHabit.singleDate;
      if (Array.isArray(newHabit.repeatDays)) payload.repeatDays = newHabit.repeatDays;
      if (newHabit.category) payload.category = newHabit.category;
      if (newHabit.colorSwatch) payload.colorSwatch = newHabit.colorSwatch;

      await setDoc(habitRef, payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  return newHabit;
}

export async function archiveHabitFromDate(
  habitId: string,
  fromDate: string,
  userId: string,
  isAuthenticated: boolean
): Promise<Habit | null> {
  const localKey = LOCAL_STORAGE_HABITS_PREFIX + userId;
  const cached = localStorage.getItem(localKey);
  const list: Habit[] = cached ? JSON.parse(cached) : [];
  const index = list.findIndex((h) => h.id === habitId);
  if (index === -1) return null;

  const updated: Habit = {
    ...list[index],
    archived: true,
    archivedFromDate: fromDate,
    updatedAt: new Date().toISOString(),
  };

  list[index] = updated;
  localStorage.setItem(localKey, JSON.stringify(list));

  if (isAuthenticated && userId && !userId.startsWith('guest_')) {
    const path = `users/${userId}/habits/${habitId}`;
    try {
      const habitRef = doc(db, 'users', userId, 'habits', habitId);
      await updateDoc(habitRef, {
        archived: true,
        archivedFromDate: fromDate,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  return updated;
}

export async function updateHabitNumericProgress(
  habitId: string,
  dateStr: string,
  newProgress: number,
  userId: string,
  isAuthenticated: boolean
): Promise<Habit | null> {
  const localKey = LOCAL_STORAGE_HABITS_PREFIX + userId;
  const cached = localStorage.getItem(localKey);
  const list: Habit[] = cached ? JSON.parse(cached) : [];
  const index = list.findIndex((h) => h.id === habitId);
  if (index === -1) return null;

  const target = list[index];
  const targetVal = target.targetValue || 1;
  const currentProgressMap = target.numericProgress || {};
  const clampedProgress = Math.max(0, Math.round(newProgress * 10) / 10);
  const updatedProgressMap = {
    ...currentProgressMap,
    [dateStr]: clampedProgress,
  };

  const datesSet = new Set(target.completedDates);
  if (clampedProgress >= targetVal) {
    datesSet.add(dateStr);
  } else {
    datesSet.delete(dateStr);
  }

  const newCompletedDates = Array.from(datesSet).sort();
  const newStreak = calculateStreak(newCompletedDates, dateStr);

  const updated: Habit = {
    ...target,
    completedDates: newCompletedDates,
    numericProgress: updatedProgressMap,
    streak: newStreak,
    updatedAt: new Date().toISOString(),
  };

  list[index] = updated;
  localStorage.setItem(localKey, JSON.stringify(list));

  if (isAuthenticated && userId && !userId.startsWith('guest_')) {
    const path = `users/${userId}/habits/${habitId}`;
    try {
      const habitRef = doc(db, 'users', userId, 'habits', habitId);
      await updateDoc(habitRef, {
        completedDates: newCompletedDates,
        numericProgress: updatedProgressMap,
        streak: newStreak,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  return updated;
}

export async function toggleHabitCompletion(
  habitId: string,
  dateStr: string,
  userId: string,
  isAuthenticated: boolean
): Promise<Habit | null> {
  const localKey = LOCAL_STORAGE_HABITS_PREFIX + userId;
  const cached = localStorage.getItem(localKey);
  const list: Habit[] = cached ? JSON.parse(cached) : [];
  const index = list.findIndex((h) => h.id === habitId);
  if (index === -1) return null;

  const target = list[index];
  const targetVal = target.targetValue || 1;
  const datesSet = new Set(target.completedDates);
  const progressMap = { ...(target.numericProgress || {}) };

  if (datesSet.has(dateStr)) {
    datesSet.delete(dateStr);
    if (target.trackingType === 'numeric') {
      progressMap[dateStr] = 0;
    }
  } else {
    datesSet.add(dateStr);
    if (target.trackingType === 'numeric') {
      progressMap[dateStr] = targetVal;
    }
  }

  const newCompletedDates = Array.from(datesSet).sort();
  const newStreak = calculateStreak(newCompletedDates, dateStr);

  const updated: Habit = {
    ...target,
    completedDates: newCompletedDates,
    numericProgress: target.trackingType === 'numeric' ? progressMap : target.numericProgress,
    streak: newStreak,
    updatedAt: new Date().toISOString(),
  };

  list[index] = updated;
  localStorage.setItem(localKey, JSON.stringify(list));

  if (isAuthenticated && userId && !userId.startsWith('guest_')) {
    const path = `users/${userId}/habits/${habitId}`;
    try {
      const habitRef = doc(db, 'users', userId, 'habits', habitId);
      const updateData: Record<string, any> = {
        completedDates: newCompletedDates,
        streak: newStreak,
        updatedAt: serverTimestamp(),
      };
      if (target.trackingType === 'numeric') {
        updateData.numericProgress = progressMap;
      }
      await updateDoc(habitRef, updateData);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  return updated;
}

export async function deleteHabit(habitId: string, userId: string, isAuthenticated: boolean): Promise<void> {
  const localKey = LOCAL_STORAGE_HABITS_PREFIX + userId;
  const cached = localStorage.getItem(localKey);
  if (cached) {
    const list: Habit[] = JSON.parse(cached);
    const filtered = list.filter((h) => h.id !== habitId);
    localStorage.setItem(localKey, JSON.stringify(filtered));
  }

  if (isAuthenticated && userId && !userId.startsWith('guest_')) {
    const path = `users/${userId}/habits/${habitId}`;
    try {
      const habitRef = doc(db, 'users', userId, 'habits', habitId);
      await deleteDoc(habitRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}
