import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  LogIn,
  LogOut,
  Plus,
  Menu,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { addDays, getTodayString, formatDisplayDate } from '../utils/dateUtils';

interface NavbarProps {
  selectedDate: string; // YYYY-MM-DD
  onDateChange: (newDate: string) => void;
  onOpenNewHabit: () => void;
  onOpenReflection: () => void;
  todayCompletionRate: number;
  isDesktopSidebarOpen: boolean;
  onOpenDesktopSidebar: () => void;
  onOpenMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedDate,
  onDateChange,
  onOpenNewHabit,
  onOpenReflection,
  todayCompletionRate,
  isDesktopSidebarOpen,
  onOpenDesktopSidebar,
  onOpenMobileMenu,
}) => {
  const { user, signInWithGoogle, signOutUser } = useAuth();

  const handlePrevDay = () => {
    onDateChange(addDays(selectedDate, -1));
  };

  const handleNextDay = () => {
    onDateChange(addDays(selectedDate, 1));
  };

  const handleToday = () => {
    onDateChange(getTodayString());
  };

  const isToday = selectedDate === getTodayString();
  const formattedDate = formatDisplayDate(selectedDate);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-2 sm:gap-4 border-b border-[#E8E1D5] bg-[#F7F5EF]/95 px-3 sm:px-6 py-3 backdrop-blur-sm">
      {/* Zone 1: Sidebar Openers & Brand Title (when sidebar closed) */}
      <div className="flex items-center gap-2 shrink-0 min-w-0">
        {/* Mobile/Small-tablet Menu Button */}
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 text-[#122B2A] hover:bg-[#E8E1D5]/60 rounded-lg transition-colors cursor-pointer"
          title="Open Sidebar"
          aria-label="Open Sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Desktop Reopen Sidebar Button when closed */}
        {!isDesktopSidebarOpen && (
          <button
            onClick={onOpenDesktopSidebar}
            className="hidden md:inline-flex items-center gap-1.5 p-2 text-[#122B2A] hover:bg-[#E8E1D5]/60 rounded-lg transition-colors cursor-pointer"
            title="Open Sidebar"
            aria-label="Open Sidebar"
          >
            <PanelLeftOpen className="h-4 w-4 text-[#122B2A]" />
          </button>
        )}

        <span
          className={`text-sm sm:text-base font-semibold tracking-tight text-[#122B2A] whitespace-nowrap truncate ${
            isDesktopSidebarOpen ? 'md:hidden' : ''
          }`}
        >
          jsr
        </span>
      </div>

      {/* Zone 2: Date Navigator & Completion */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <div className="flex items-center rounded-xl border border-[#E8E1D5] bg-white p-1 shadow-2xs">
          <button
            type="button"
            onClick={handlePrevDay}
            className="rounded-lg p-1.5 text-[#122B2A]/70 hover:bg-[#E8E1D5]/50 hover:text-[#122B2A] transition-colors cursor-pointer"
            title="Previous Day"
            aria-label="Previous Day"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {/* Interactive Date Picker Trigger */}
          <label className="relative flex items-center gap-1.5 px-2.5 sm:px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer hover:bg-[#E8E1D5]/50 text-[#122B2A]">
            <Calendar className="h-3.5 w-3.5 text-[#34564D] shrink-0" />
            <span className={isToday ? 'text-[#122B2A] font-semibold' : 'text-[#122B2A]'}>
              {isToday ? 'Today' : formattedDate}
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) {
                  onDateChange(e.target.value);
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              aria-label="Choose date"
            />
          </label>

          <button
            type="button"
            onClick={handleNextDay}
            className="rounded-lg p-1.5 text-[#122B2A]/70 hover:bg-[#E8E1D5]/50 hover:text-[#122B2A] transition-colors cursor-pointer"
            title="Next Day"
            aria-label="Next Day"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {!isToday && (
          <button
            type="button"
            onClick={handleToday}
            className="hidden sm:inline-flex px-2.5 py-1 text-xs font-mono font-medium text-[#34564D] hover:text-[#122B2A] hover:bg-[#E8E1D5]/60 rounded-lg transition-colors cursor-pointer"
          >
            Today
          </button>
        )}

        <div className="hidden lg:flex items-center gap-1 text-xs text-[#122B2A]/70 px-2 font-mono whitespace-nowrap">
          <span className="font-semibold text-[#122B2A]">{todayCompletionRate}%</span>
          <span>done</span>
        </div>
      </div>

      {/* Zone 3: Actions & Account */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenReflection}
          className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#122B2A] bg-white border border-[#E8E1D5] rounded-xl hover:bg-[#E8E1D5]/50 transition-colors whitespace-nowrap shadow-2xs cursor-pointer"
        >
          Daily Reflection
        </button>

        <button
          type="button"
          onClick={onOpenNewHabit}
          className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-[#F7F5EF] bg-[#122B2A] hover:bg-[#34564D] rounded-xl transition-colors whitespace-nowrap shadow-xs cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">New Habit</span>
          <span className="sm:hidden">Add</span>
        </button>

        <div className="h-4 w-px bg-[#E8E1D5] mx-0.5 hidden sm:block" />

        {user ? (
          <div className="flex items-center gap-1.5">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="h-7 w-7 rounded-full border border-[#E8E1D5] object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8E1D5] border border-[#BBA58D] text-xs font-medium text-[#122B2A]">
                {(user.displayName || user.email || 'U')[0].toUpperCase()}
              </div>
            )}
            <button
              type="button"
              onClick={signOutUser}
              className="p-1.5 text-[#122B2A]/50 hover:text-red-700 hover:bg-[#E8E1D5]/50 rounded-lg transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={signInWithGoogle}
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-[#122B2A]/80 hover:text-[#122B2A] hover:bg-[#E8E1D5]/60 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            title="Sign in with Google"
          >
            <LogIn className="h-3.5 w-3.5 text-[#34564D]" />
            <span className="hidden md:inline">Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
