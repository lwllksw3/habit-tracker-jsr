import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { HabitBlockSection } from './components/HabitBlockSection';
import { AddHabitModal } from './components/AddHabitModal';
import { DeleteHabitModal } from './components/DeleteHabitModal';
import { ProgressCharts } from './components/ProgressCharts';
import { ReflectionModal } from './components/ReflectionModal';
import { ReflectionView } from './components/ReflectionView';
import { AccountView } from './components/AccountView';
import { AICoachView } from './components/AICoachView';
import { SettingsView } from './components/SettingsView';
import { Habit, HabitBlock, DailyReflection } from './types';
import {
  fetchHabits,
  saveHabit,
  archiveHabitFromDate,
  toggleHabitCompletion,
  updateHabitNumericProgress,
  deleteHabit,
  isHabitActiveOnDate,
  INITIAL_DEFAULT_HABITS,
} from './services/habitService';
import {
  fetchReflections,
  saveReflection,
} from './services/reflectionService';
import { getTodayString, formatDisplayDate } from './utils/dateUtils';
import { Calendar, Plus, BookOpen, CheckCircle2, BarChart2, User, GraduationCap, Settings } from 'lucide-react';

const MainApp: React.FC = () => {
  const { user, effectiveUserId, loading: authLoading } = useAuth();

  const [selectedDate, setSelectedDate] = useState<string>(getTodayString);
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [selectedBlockFilter, setSelectedBlockFilter] = useState<HabitBlock | 'all'>('all');

  // Sidebar open/close state
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState<boolean>(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const [habits, setHabits] = useState<Habit[]>([]);
  const [reflections, setReflections] = useState<DailyReflection[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  // Modals state
  const [isAddHabitModalOpen, setIsAddHabitModalOpen] = useState(false);
  const [targetAddBlock, setTargetAddBlock] = useState<HabitBlock>('morning');
  const [habitPendingDelete, setHabitPendingDelete] = useState<Habit | null>(null);
  const [isReflectionModalOpen, setIsReflectionModalOpen] = useState(false);
  const [targetReflectionDate, setTargetReflectionDate] = useState<string>(getTodayString);

  // Load data whenever user identity changes
  const loadData = useCallback(async () => {
    setDataLoading(true);
    try {
      const isAuthed = Boolean(user);
      const [fetchedHabits, fetchedReflections] = await Promise.all([
        fetchHabits(effectiveUserId, isAuthed),
        fetchReflections(effectiveUserId, isAuthed),
      ]);
      setHabits(fetchedHabits);
      setReflections(fetchedReflections);
    } catch (err) {
      console.error('Error loading habits or reflections:', err);
    } finally {
      setDataLoading(false);
    }
  }, [user, effectiveUserId]);

  useEffect(() => {
    if (!authLoading) {
      loadData();
    }
  }, [authLoading, loadData]);

  // Handle Habit Toggle
  const handleToggleHabit = async (habitId: string) => {
    const isAuthed = Boolean(user);
    try {
      const updated = await toggleHabitCompletion(habitId, selectedDate, effectiveUserId, isAuthed);
      if (updated) {
        setHabits((prev) => prev.map((h) => (h.id === habitId ? updated : h)));
      }
    } catch (err) {
      console.error('Failed to toggle habit:', err);
    }
  };

  // Handle Numeric Progress Update
  const handleUpdateNumericProgress = async (habitId: string, newProgress: number) => {
    const isAuthed = Boolean(user);
    try {
      const updated = await updateHabitNumericProgress(habitId, selectedDate, newProgress, effectiveUserId, isAuthed);
      if (updated) {
        setHabits((prev) => prev.map((h) => (h.id === habitId ? updated : h)));
      }
    } catch (err) {
      console.error('Failed to update numeric progress:', err);
    }
  };

  // Handle Keep History (Archive from selectedDate)
  const handleKeepHistoryDelete = async (habitId: string, fromDate: string) => {
    const isAuthed = Boolean(user);
    try {
      const updated = await archiveHabitFromDate(habitId, fromDate, effectiveUserId, isAuthed);
      if (updated) {
        setHabits((prev) => prev.map((h) => (h.id === habitId ? updated : h)));
      }
    } catch (err) {
      console.error('Failed to archive habit:', err);
    }
  };

  // Handle Delete Completely
  const handleDeleteCompletely = async (habitId: string) => {
    const isAuthed = Boolean(user);
    try {
      await deleteHabit(habitId, effectiveUserId, isAuthed);
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
    } catch (err) {
      console.error('Failed to delete habit:', err);
    }
  };

  // Handle Add Habit
  const handleSaveHabit = async (newHabitData: any) => {
    const isAuthed = Boolean(user);
    const created = await saveHabit(newHabitData, effectiveUserId, isAuthed);
    setHabits((prev) => [...prev, created]);
  };

  // Handle Import & Reset for Settings
  const handleImportHabits = (importedHabits: Habit[]) => {
    setHabits(importedHabits);
    const localKey = 'habitflow_habits_' + effectiveUserId;
    localStorage.setItem(localKey, JSON.stringify(importedHabits));
  };

  const handleResetHabits = () => {
    const defaults = INITIAL_DEFAULT_HABITS(effectiveUserId);
    setHabits(defaults);
    const localKey = 'habitflow_habits_' + effectiveUserId;
    localStorage.setItem(localKey, JSON.stringify(defaults));
  };

  // Handle Save Reflection
  const handleSaveReflection = async (newReflectionData: any) => {
    const isAuthed = Boolean(user);
    const saved = await saveReflection(newReflectionData, effectiveUserId, isAuthed);
    setReflections((prev) => {
      const idx = prev.findIndex((r) => r.date === saved.date);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
  };

  // Active habits scheduled specifically for selectedDate
  const scheduledHabitsForDate = useMemo(
    () => habits.filter((h) => isHabitActiveOnDate(h, selectedDate)),
    [habits, selectedDate]
  );

  // Calculate today's adherence stats
  const todayStats = useMemo(() => {
    const total = scheduledHabitsForDate.length;
    const completed = scheduledHabitsForDate.filter((h) => h.completedDates.includes(selectedDate)).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak || 0), 0);

    return { total, completed, percentage, bestStreak };
  }, [scheduledHabitsForDate, habits, selectedDate]);

  // Block counts for selected date
  const blockCounts = useMemo(() => {
    const counts = {
      morning: { total: 0, completed: 0 },
      deep_work: { total: 0, completed: 0 },
      evening: { total: 0, completed: 0 },
    };

    scheduledHabitsForDate.forEach((h) => {
      counts[h.block].total += 1;
      if (h.completedDates.includes(selectedDate)) {
        counts[h.block].completed += 1;
      }
    });

    return counts;
  }, [scheduledHabitsForDate, selectedDate]);

  // Group habits for selectedDate by block
  const morningHabits = useMemo(
    () => scheduledHabitsForDate.filter((h) => h.block === 'morning'),
    [scheduledHabitsForDate]
  );
  const deepWorkHabits = useMemo(
    () => scheduledHabitsForDate.filter((h) => h.block === 'deep_work'),
    [scheduledHabitsForDate]
  );
  const eveningHabits = useMemo(
    () => scheduledHabitsForDate.filter((h) => h.block === 'evening'),
    [scheduledHabitsForDate]
  );

  const openNewHabitModal = (block?: HabitBlock) => {
    if (block) setTargetAddBlock(block);
    setIsAddHabitModalOpen(true);
  };

  const openReflectionModal = (dateStr?: string) => {
    setTargetReflectionDate(dateStr || selectedDate);
    setIsReflectionModalOpen(true);
  };

  const activeReflection = reflections.find((r) => r.date === targetReflectionDate);

  const isToday = selectedDate === getTodayString();
  const formattedSelectedDate = formatDisplayDate(selectedDate, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen flex bg-[#F7F5EF] text-[#122B2A] font-sans selection:bg-[#122B2A] selection:text-[#F7F5EF]">
      {/* Leftmost Full-Height Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        selectedBlockFilter={selectedBlockFilter}
        onBlockFilterChange={setSelectedBlockFilter}
        todayStats={todayStats}
        blockCounts={blockCounts}
        isDesktopOpen={isDesktopSidebarOpen}
        onCloseDesktop={() => setIsDesktopSidebarOpen(false)}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Right Column: Top Navbar + Scrollable Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          onOpenNewHabit={() => openNewHabitModal()}
          onOpenReflection={() => openReflectionModal(selectedDate)}
          todayCompletionRate={todayStats.percentage}
          isDesktopSidebarOpen={isDesktopSidebarOpen}
          onOpenDesktopSidebar={() => setIsDesktopSidebarOpen(true)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 overflow-y-auto">
          {dataLoading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-xs text-[#34564D] font-mono animate-pulse">
                Loading routines and reflection logs...
              </div>
            </div>
          ) : activeTab === 'today' ? (
            <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto">
              {/* Daily Context Banner */}
              <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#34564D] font-mono">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{formattedSelectedDate} {isToday && '· Today'}</span>
                  </div>
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-[#122B2A]">
                    Daily Process & Workstation Rhythm
                  </h1>
                  <p className="text-xs text-[#122B2A]/70">
                    {todayStats.completed === todayStats.total && todayStats.total > 0
                      ? 'All scheduled rituals completed for this date. Exceptional consistency.'
                      : `${todayStats.completed} of ${todayStats.total} rituals completed. Protect high-leverage focus.`}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    onClick={() => openReflectionModal(selectedDate)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#122B2A] bg-[#E8E1D5]/40 border border-[#E8E1D5] rounded-xl hover:bg-[#E8E1D5]/80 transition-colors shadow-2xs cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#122B2A]" />
                    <span>Log Reflection</span>
                  </button>

                  <button
                    onClick={() => openNewHabitModal()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#F7F5EF] bg-[#122B2A] rounded-xl hover:bg-[#34564D] transition-colors shadow-xs cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Habit</span>
                  </button>
                </div>
              </div>

              {/* Time-Blocked Routine Sections */}
              {(selectedBlockFilter === 'all' || selectedBlockFilter === 'morning') && (
                <HabitBlockSection
                  block="morning"
                  habits={morningHabits}
                  selectedDate={selectedDate}
                  onToggleHabit={handleToggleHabit}
                  onDeleteRequest={(h) => setHabitPendingDelete(h)}
                  onAddHabitInBlock={openNewHabitModal}
                  onUpdateNumericProgress={handleUpdateNumericProgress}
                />
              )}

              {(selectedBlockFilter === 'all' || selectedBlockFilter === 'deep_work') && (
                <HabitBlockSection
                  block="deep_work"
                  habits={deepWorkHabits}
                  selectedDate={selectedDate}
                  onToggleHabit={handleToggleHabit}
                  onDeleteRequest={(h) => setHabitPendingDelete(h)}
                  onAddHabitInBlock={openNewHabitModal}
                  onUpdateNumericProgress={handleUpdateNumericProgress}
                />
              )}

              {(selectedBlockFilter === 'all' || selectedBlockFilter === 'evening') && (
                <HabitBlockSection
                  block="evening"
                  habits={eveningHabits}
                  selectedDate={selectedDate}
                  onToggleHabit={handleToggleHabit}
                  onDeleteRequest={(h) => setHabitPendingDelete(h)}
                  onAddHabitInBlock={openNewHabitModal}
                  onUpdateNumericProgress={handleUpdateNumericProgress}
                />
              )}
            </div>
          ) : activeTab === 'coach' ? (
            <div className="max-w-5xl mx-auto">
              <AICoachView
                habits={habits}
                reflections={reflections}
                selectedDate={selectedDate}
                onSelectDate={(date) => {
                  setSelectedDate(date);
                  setActiveTab('today');
                }}
                onAdoptMicroHabit={handleSaveHabit}
              />
            </div>
          ) : activeTab === 'analytics' ? (
            <div className="max-w-5xl mx-auto">
              <ProgressCharts
                habits={habits}
                reflections={reflections}
                selectedDate={selectedDate}
                onSelectDate={(date) => {
                  setSelectedDate(date);
                  setActiveTab('today');
                }}
              />
            </div>
          ) : activeTab === 'reflections' ? (
            <div className="max-w-5xl mx-auto">
              <ReflectionView
                reflections={reflections}
                selectedDate={selectedDate}
                onOpenReflectionModal={openReflectionModal}
                onSelectDate={(date) => setSelectedDate(date)}
              />
            </div>
          ) : activeTab === 'settings' ? (
            <div className="max-w-5xl mx-auto">
              <SettingsView
                habits={habits}
                reflections={reflections}
                onImportHabits={handleImportHabits}
                onResetHabits={handleResetHabits}
              />
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              <AccountView habits={habits} reflections={reflections} />
            </div>
          )}
        </main>

        {/* Mobile Bottom Tab Bar for Phones */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#E8E1D5] bg-white/95 backdrop-blur-sm h-14 px-1">
          <button
            onClick={() => setActiveTab('today')}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
              activeTab === 'today' ? 'text-[#122B2A] font-semibold' : 'text-[#122B2A]/55'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Routine</span>
          </button>

          <button
            onClick={() => setActiveTab('coach')}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
              activeTab === 'coach' ? 'text-[#122B2A] font-semibold' : 'text-[#122B2A]/55'
            }`}
          >
            <GraduationCap className="h-4 w-4 text-[#BBA58D]" />
            <span>Coach</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
              activeTab === 'analytics' ? 'text-[#122B2A] font-semibold' : 'text-[#122B2A]/55'
            }`}
          >
            <BarChart2 className="h-4 w-4" />
            <span>Charts</span>
          </button>

          <button
            onClick={() => setActiveTab('reflections')}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
              activeTab === 'reflections' ? 'text-[#122B2A] font-semibold' : 'text-[#122B2A]/55'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Journal</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
              activeTab === 'settings' ? 'text-[#122B2A] font-semibold' : 'text-[#122B2A]/55'
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('account')}
            className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
              activeTab === 'account' ? 'text-[#122B2A] font-semibold' : 'text-[#122B2A]/55'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Account</span>
          </button>
        </nav>
      </div>

      {/* Add Habit Modal */}
      <AddHabitModal
        isOpen={isAddHabitModalOpen}
        onClose={() => setIsAddHabitModalOpen(false)}
        defaultBlock={targetAddBlock}
        selectedDate={selectedDate}
        onSave={handleSaveHabit}
      />

      {/* Delete Habit Confirmation Modal (Keep History vs Delete Completely) */}
      <DeleteHabitModal
        isOpen={Boolean(habitPendingDelete)}
        onClose={() => setHabitPendingDelete(null)}
        habit={habitPendingDelete}
        selectedDate={selectedDate}
        onKeepHistory={handleKeepHistoryDelete}
        onDeleteCompletely={handleDeleteCompletely}
      />

      {/* Daily Reflection Modal */}
      <ReflectionModal
        isOpen={isReflectionModalOpen}
        onClose={() => setIsReflectionModalOpen(false)}
        selectedDate={targetReflectionDate}
        existingReflection={activeReflection}
        onSave={handleSaveReflection}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
