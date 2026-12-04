import {
  CheckCircle2,
  BarChart2,
  BookOpen,
  User,
  GraduationCap,
  Sun,
  Target,
  Moon,
  Cloud,
  HardDrive,
  X,
  Settings,
} from 'lucide-react';
import { HabitBlock } from '../types';
import { useAuth } from '../context/AuthContext';

export type ActiveTab = 'today' | 'coach' | 'analytics' | 'reflections' | 'account' | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  selectedBlockFilter: HabitBlock | 'all';
  onBlockFilterChange: (block: HabitBlock | 'all') => void;
  todayStats: {
    total: number;
    completed: number;
    percentage: number;
    bestStreak: number;
  };
  blockCounts: {
    morning: { total: number; completed: number };
    deep_work: { total: number; completed: number };
    evening: { total: number; completed: number };
  };
  isDesktopOpen: boolean;
  onCloseDesktop: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  selectedBlockFilter,
  onBlockFilterChange,
  todayStats,
  blockCounts,
  isDesktopOpen,
  onCloseDesktop,
  isMobileOpen,
  onCloseMobile,
}) => {
  const { user } = useAuth();

  const handleSelectTab = (tab: ActiveTab) => {
    onTabChange(tab);
    onCloseMobile();
  };

  const renderInnerContent = (onCloseClick: () => void) => (
    <div className="h-full flex flex-col justify-between p-4 bg-white border-r border-[#E8E1D5] w-64">
      <div className="space-y-6 overflow-y-auto pr-0.5">
        {/* Brand Lockup & Close Button */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E8E1D5]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#122B2A] text-[#F7F5EF] font-mono text-sm font-semibold shadow-2xs shrink-0">
              J
            </div>
            <div className="truncate">
              <span className="text-sm font-semibold tracking-tight text-[#122B2A] block leading-tight">
                jsr
              </span>
              <span className="text-[10px] text-[#34564D] font-mono uppercase tracking-wider block font-medium">
                Nordic Forest Workspace
              </span>
            </div>
          </div>

          <button
            onClick={onCloseClick}
            className="p-1.5 text-[#122B2A]/60 hover:text-[#122B2A] hover:bg-[#E8E1D5]/60 rounded-lg transition-colors cursor-pointer shrink-0"
            title="Close Sidebar"
            aria-label="Close Sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Primary Tab Navigation */}
        <nav className="space-y-1">
          <button
            onClick={() => handleSelectTab('today')}
            className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              activeTab === 'today'
                ? 'bg-[#122B2A] text-[#F7F5EF] shadow-xs'
                : 'text-[#122B2A]/80 hover:text-[#122B2A] hover:bg-[#E8E1D5]/50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="truncate">Today's Routine</span>
            </div>
            <span
              className={`text-[11px] font-mono tabular-nums ${
                activeTab === 'today' ? 'text-[#F7F5EF]/80' : 'text-[#34564D]'
              }`}
            >
              {todayStats.completed}/{todayStats.total}
            </span>
          </button>

          <button
            onClick={() => handleSelectTab('coach')}
            className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              activeTab === 'coach'
                ? 'bg-[#122B2A] text-[#F7F5EF] shadow-xs'
                : 'text-[#122B2A]/80 hover:text-[#122B2A] hover:bg-[#E8E1D5]/50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <GraduationCap className="h-4 w-4 shrink-0 text-[#BBA58D]" />
              <span className="truncate">AI Study Coach</span>
            </div>
            <span className="text-[10px] font-mono text-[#34564D] bg-[#E8E1D5]/60 px-1.5 py-0.5 rounded border border-[#BBA58D]">
              AI
            </span>
          </button>

          <button
            onClick={() => handleSelectTab('analytics')}
            className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-[#122B2A] text-[#F7F5EF] shadow-xs'
                : 'text-[#122B2A]/80 hover:text-[#122B2A] hover:bg-[#E8E1D5]/50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <BarChart2 className="h-4 w-4 shrink-0" />
              <span className="truncate">Progress Analytics</span>
            </div>
          </button>

          <button
            onClick={() => handleSelectTab('reflections')}
            className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              activeTab === 'reflections'
                ? 'bg-[#122B2A] text-[#F7F5EF] shadow-xs'
                : 'text-[#122B2A]/80 hover:text-[#122B2A] hover:bg-[#E8E1D5]/50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <BookOpen className="h-4 w-4 shrink-0" />
              <span className="truncate">Daily Reflections</span>
            </div>
          </button>

          <button
            onClick={() => handleSelectTab('account')}
            className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              activeTab === 'account'
                ? 'bg-[#122B2A] text-[#F7F5EF] shadow-xs'
                : 'text-[#122B2A]/80 hover:text-[#122B2A] hover:bg-[#E8E1D5]/50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <User className="h-4 w-4 shrink-0" />
              <span className="truncate">Account</span>
            </div>
            {!user && (
              <span className={`text-[10px] font-mono ${activeTab === 'account' ? 'text-[#F7F5EF]/75' : 'text-[#34564D]'}`}>
                Guest
              </span>
            )}
          </button>

          <button
            onClick={() => handleSelectTab('settings')}
            className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#122B2A] text-[#F7F5EF] shadow-xs'
                : 'text-[#122B2A]/80 hover:text-[#122B2A] hover:bg-[#E8E1D5]/50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Settings className="h-4 w-4 shrink-0" />
              <span className="truncate">Settings</span>
            </div>
          </button>
        </nav>

        {/* Time-Block Filter */}
        {activeTab === 'today' && (
          <div className="space-y-1.5 pt-2 border-t border-[#E8E1D5]">
            <span className="text-[10px] font-semibold text-[#34564D] tracking-wider uppercase px-2 font-mono">
              Time Blocks
            </span>

            <div className="space-y-0.5">
              <button
                onClick={() => {
                  onBlockFilterChange('all');
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  selectedBlockFilter === 'all'
                    ? 'bg-[#E8E1D5]/60 text-[#122B2A] font-semibold border border-[#BBA58D]'
                    : 'text-[#122B2A]/70 hover:text-[#122B2A] hover:bg-[#E8E1D5]/30'
                }`}
              >
                <span>All Blocks</span>
                <span className="font-mono text-[11px] text-[#34564D]">{todayStats.total}</span>
              </button>

              <button
                onClick={() => {
                  onBlockFilterChange('morning');
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  selectedBlockFilter === 'morning'
                    ? 'bg-[#E8E1D5]/60 text-[#122B2A] font-semibold border border-[#BBA58D]'
                    : 'text-[#122B2A]/70 hover:text-[#122B2A] hover:bg-[#E8E1D5]/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sun className="h-3.5 w-3.5 text-[#BBA58D]" />
                  <span>Morning</span>
                </div>
                <span className="font-mono text-[11px] text-[#34564D]">
                  {blockCounts.morning.completed}/{blockCounts.morning.total}
                </span>
              </button>

              <button
                onClick={() => {
                  onBlockFilterChange('deep_work');
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  selectedBlockFilter === 'deep_work'
                    ? 'bg-[#E8E1D5]/60 text-[#122B2A] font-semibold border border-[#BBA58D]'
                    : 'text-[#122B2A]/70 hover:text-[#122B2A] hover:bg-[#E8E1D5]/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Target className="h-3.5 w-3.5 text-[#34564D]" />
                  <span>Deep Work</span>
                </div>
                <span className="font-mono text-[11px] text-[#34564D]">
                  {blockCounts.deep_work.completed}/{blockCounts.deep_work.total}
                </span>
              </button>

              <button
                onClick={() => {
                  onBlockFilterChange('evening');
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  selectedBlockFilter === 'evening'
                    ? 'bg-[#E8E1D5]/60 text-[#122B2A] font-semibold border border-[#BBA58D]'
                    : 'text-[#122B2A]/70 hover:text-[#122B2A] hover:bg-[#E8E1D5]/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Moon className="h-3.5 w-3.5 text-[#122B2A]" />
                  <span>Evening</span>
                </div>
                <span className="font-mono text-[11px] text-[#122B2A]">
                  {blockCounts.evening.completed}/{blockCounts.evening.total}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Daily Completion Meter */}
        <div className="rounded-xl border border-[#E8E1D5] bg-[#E8E1D5]/30 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#122B2A]/70">Execution</span>
            <span className="text-xs font-mono font-semibold text-[#122B2A] tabular-nums">
              {todayStats.percentage}%
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8E1D5]">
            <div
              className="h-full bg-[#122B2A] transition-all duration-300 ease-out"
              style={{ width: `${todayStats.percentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#122B2A]/60 pt-1 border-t border-[#E8E1D5]">
            <span>Best Streak</span>
            <span className="font-mono font-medium text-[#34564D]">
              {todayStats.bestStreak} {todayStats.bestStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>
      </div>

      {/* Sync Footer */}
      <div className="pt-3 border-t border-[#E8E1D5]">
        <button
          onClick={() => handleSelectTab('account')}
          className="w-full flex items-center gap-2 text-left text-xs text-[#122B2A]/70 hover:text-[#122B2A] transition-colors cursor-pointer"
        >
          {user ? (
            <>
              <Cloud className="h-3.5 w-3.5 text-[#122B2A] shrink-0" />
              <div className="truncate">
                <span className="text-[#122B2A] font-medium truncate block text-xs">Cloud Synced</span>
                <span className="text-[10px] text-[#122B2A]/50 truncate block font-mono">{user.email}</span>
              </div>
            </>
          ) : (
            <>
              <HardDrive className="h-3.5 w-3.5 text-[#BBA58D] shrink-0" />
              <div className="leading-tight">
                <span className="text-[#122B2A] font-medium block text-xs">Local Mode</span>
                <span className="text-[10px] text-[#34564D] block">Tap to sign in & sync</span>
              </div>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop / Tablet Full-Height Left Sidebar (Able to close completely) */}
      {isDesktopOpen && (
        <aside className="hidden md:block shrink-0 sticky top-0 h-screen z-20">
          {renderInnerContent(onCloseDesktop)}
        </aside>
      )}

      {/* Mobile Drawer (Responsive Overlay) */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#122B2A]/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative h-full shadow-2xl z-10">
            {renderInnerContent(onCloseMobile)}
          </div>
        </div>
      )}
    </>
  );
};
