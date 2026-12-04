import React, { useState } from 'react';
import { User, LogIn, LogOut, Cloud, ShieldCheck, Download, HardDrive, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Habit, DailyReflection } from '../types';

interface AccountViewProps {
  habits: Habit[];
  reflections: DailyReflection[];
}

export const AccountView: React.FC<AccountViewProps> = ({ habits, reflections }) => {
  const { user, signInWithGoogle, signOutUser, effectiveUserId } = useAuth();
  const [downloading, setDownloading] = useState(false);

  const handleExportData = () => {
    setDownloading(true);
    try {
      const exportObject = {
        exportedAt: new Date().toISOString(),
        userId: effectiveUserId,
        isCloudUser: Boolean(user),
        habits,
        reflections,
      };

      const blob = new Blob([JSON.stringify(exportObject, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `process_cadence_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  const activeHabitsCount = habits.filter((h) => !h.archived).length;
  const totalCompletedChecks = habits.reduce((acc, h) => acc + h.completedDates.length, 0);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="border-b border-[#E8E1D5] pb-4">
        <h2 className="text-lg font-semibold tracking-tight text-[#122B2A]">
          Account & Cloud Synchronization
        </h2>
        <p className="text-xs text-[#122B2A]/70">
          Manage your identity, device synchronization, and personal productivity data backups.
        </p>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl border border-[#E8E1D5] bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="h-14 w-14 rounded-full border border-[#E8E1D5] object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8E1D5] border border-[#BBA58D] text-[#122B2A] font-semibold text-lg">
                {user ? (user.displayName || user.email || 'U')[0].toUpperCase() : <User className="h-6 w-6" />}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#122B2A]">
                  {user ? user.displayName || 'Google Account' : 'Guest Workstation'}
                </h3>
                {user ? (
                  <span className="text-[11px] font-mono text-[#122B2A] bg-[#E8E1D5]/50 px-2 py-0.5 rounded border border-[#BBA58D]">
                    Cloud Synced
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-[#34564D] bg-[#E8E1D5]/50 px-2 py-0.5 rounded border border-[#BBA58D]">
                    Local Storage
                  </span>
                )}
              </div>
              <p className="text-xs text-[#122B2A]/60 mt-0.5 font-mono">
                {user ? user.email : `Guest ID: ${effectiveUserId}`}
              </p>
            </div>
          </div>

          <div>
            {user ? (
              <button
                onClick={signOutUser}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#122B2A]/80 hover:text-red-700 bg-[#E8E1D5]/40 hover:bg-red-50 border border-[#E8E1D5] rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#F7F5EF] bg-[#122B2A] hover:bg-[#34564D] rounded-xl transition-colors shadow-xs cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign in with Google</span>
              </button>
            )}
          </div>
        </div>

        {/* Sync Status Banner */}
        <div className="rounded-xl border border-[#E8E1D5] bg-[#E8E1D5]/30 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {user ? (
              <Cloud className="h-5 w-5 text-[#122B2A]" />
            ) : (
              <HardDrive className="h-5 w-5 text-[#BBA58D]" />
            )}
            <div>
              <div className="text-xs font-semibold text-[#122B2A]">
                {user ? 'Database: Google Cloud Firestore' : 'Storage: Browser Local Cache'}
              </div>
              <div className="text-[11px] text-[#122B2A]/60">
                {user
                  ? 'Your habits, routines, and daily reflection logs sync automatically in real time.'
                  : 'Your data is saved safely in this browser. Sign in to access your data from other devices.'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Metrics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#E8E1D5] bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-[#122B2A]/60 block">Active Habits</span>
          <span className="mt-2 text-2xl font-bold font-mono text-[#122B2A] tabular-nums block">
            {activeHabitsCount}
          </span>
          <span className="text-[11px] text-[#34564D] font-mono mt-1 block">
            Scheduled across time blocks
          </span>
        </div>

        <div className="rounded-xl border border-[#E8E1D5] bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-[#122B2A]/60 block">Daily Reflections</span>
          <span className="mt-2 text-2xl font-bold font-mono text-[#122B2A] tabular-nums block">
            {reflections.length}
          </span>
          <span className="text-[11px] text-[#122B2A] font-mono mt-1 block">
            Logged reviews & scores
          </span>
        </div>

        <div className="rounded-xl border border-[#E8E1D5] bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-[#122B2A]/60 block">Total Habit Completions</span>
          <span className="mt-2 text-2xl font-bold font-mono text-[#122B2A] tabular-nums block">
            {totalCompletedChecks}
          </span>
          <span className="text-[11px] text-[#BBA58D] font-mono mt-1 block">
            Lifetime checkmarks
          </span>
        </div>
      </div>

      {/* Data Backup & Portability */}
      <div className="rounded-2xl border border-[#E8E1D5] bg-white p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-[#122B2A]">
            Data Portability & Export
          </h3>
          <p className="text-xs text-[#122B2A]/70">
            Export a full JSON copy of all your habits, streaks, and reflection entries at any time.
          </p>
        </div>

        <button
          onClick={handleExportData}
          disabled={downloading}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#122B2A] bg-[#E8E1D5]/40 hover:bg-[#E8E1D5]/80 border border-[#E8E1D5] rounded-xl transition-colors cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-[#122B2A]" />
          <span>{downloading ? 'Exporting...' : 'Export Workspace Data (.json)'}</span>
        </button>
      </div>
    </div>
  );
};
