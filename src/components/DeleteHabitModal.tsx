import React from 'react';
import { X, Archive, Trash2, Calendar } from 'lucide-react';
import { Habit } from '../types';
import { formatDisplayDate } from '../utils/dateUtils';

interface DeleteHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  habit: Habit | null;
  selectedDate: string;
  onKeepHistory: (habitId: string, fromDate: string) => Promise<void>;
  onDeleteCompletely: (habitId: string) => Promise<void>;
}

export const DeleteHabitModal: React.FC<DeleteHabitModalProps> = ({
  isOpen,
  onClose,
  habit,
  selectedDate,
  onKeepHistory,
  onDeleteCompletely,
}) => {
  if (!isOpen || !habit) return null;

  const dateLabel = formatDisplayDate(selectedDate, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#122B2A]/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[#E8E1D5] bg-white p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-mono text-[#34564D] uppercase tracking-wider block mb-1 font-medium">
              Remove Habit
            </span>
            <h3 className="text-base font-semibold text-[#122B2A] leading-snug">
              "{habit.title}"
            </h3>
            <p className="text-xs text-[#122B2A]/70 mt-1">
              Choose how you want to handle past completion history.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#122B2A]/40 hover:bg-[#E8E1D5]/60 hover:text-[#122B2A] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Action Choices */}
        <div className="space-y-3">
          {/* Option 1: Keep History (Archive from date) */}
          <button
            type="button"
            onClick={async () => {
              await onKeepHistory(habit.id, selectedDate);
              onClose();
            }}
            className="w-full text-left p-3.5 rounded-xl border border-[#E8E1D5] bg-[#E8E1D5]/40 hover:bg-[#E8E1D5]/80 transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#BBA58D]/25 text-[#34564D] shrink-0">
                <Archive className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-[#122B2A]">
                  Keep past days' history
                </div>
                <div className="text-[11px] text-[#122B2A]/70 leading-relaxed mt-0.5">
                  Stop from {dateLabel} forward. Past checks and streak metrics remain saved in your progress charts.
                </div>
              </div>
            </div>
          </button>

          {/* Option 2: Delete Completely */}
          <button
            type="button"
            onClick={async () => {
              await onDeleteCompletely(habit.id);
              onClose();
            }}
            className="w-full text-left p-3.5 rounded-xl border border-red-200/80 bg-red-50/40 hover:bg-red-50 transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-100 text-red-600 shrink-0">
                <Trash2 className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-red-700">
                  Delete completely
                </div>
                <div className="text-[11px] text-red-600/80 leading-relaxed mt-0.5">
                  Permanently remove this habit and wipe all past checkmarks across all dates.
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t border-[#E8E1D5]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-[#122B2A]/70 hover:text-[#122B2A] rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
