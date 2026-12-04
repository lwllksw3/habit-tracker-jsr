import React from 'react';
import { Check, Flame, Trash2, Plus, Minus, Calendar, Hash } from 'lucide-react';
import { Habit } from '../types';

interface HabitCardProps {
  habit: Habit;
  selectedDate: string;
  isCompleted: boolean;
  onToggle: (habitId: string) => void;
  onDeleteRequest: (habit: Habit) => void;
  onUpdateNumericProgress?: (habitId: string, newProgress: number) => void;
}

const CATEGORY_NAMES: Record<string, string> = {
  fitness: 'Fitness',
  work_study: 'Work & Study',
  mindfulness: 'Mindfulness',
  health: 'Health',
  learning: 'Learning',
  personal: 'Personal',
};

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  selectedDate,
  isCompleted,
  onToggle,
  onDeleteRequest,
  onUpdateNumericProgress,
}) => {
  const blockLabelMap: Record<string, string> = {
    morning: 'Morning Kickoff',
    deep_work: 'Deep Work',
    evening: 'Evening Wind-Down',
  };

  const isNumeric = habit.trackingType === 'numeric';
  const targetVal = habit.targetValue || 1;
  const currentVal =
    habit.numericProgress && typeof habit.numericProgress[selectedDate] === 'number'
      ? habit.numericProgress[selectedDate]
      : isCompleted
      ? targetVal
      : 0;

  const progressPercent = Math.min(100, Math.round((currentVal / targetVal) * 100));
  const swatchColor = habit.colorSwatch || '#34564D';

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onUpdateNumericProgress) {
      onUpdateNumericProgress(habit.id, currentVal + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onUpdateNumericProgress) {
      onUpdateNumericProgress(habit.id, Math.max(0, currentVal - 1));
    }
  };

  return (
    <div
      className={`group relative flex flex-col sm:flex-row sm:items-start gap-3 rounded-2xl border p-4 transition-all duration-150 ${
        isCompleted
          ? 'border-[#E8E1D5] bg-[#E8E1D5]/20 text-[#122B2A]/60'
          : 'border-[#E8E1D5] bg-white shadow-2xs hover:border-[#BBA58D] hover:shadow-xs text-[#122B2A]'
      }`}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        {/* Checkbox Trigger */}
        <button
          type="button"
          onClick={() => onToggle(habit.id)}
          aria-label={`Mark ${habit.title} as ${isCompleted ? 'incomplete' : 'completed'}`}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all duration-150 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#122B2A] focus-visible:outline-none ${
            isCompleted
              ? 'border-[#122B2A] bg-[#122B2A] text-[#F7F5EF] shadow-xs'
              : 'border-[#E8E1D5] bg-white hover:border-[#34564D]'
          }`}
          style={isCompleted && habit.colorSwatch ? { backgroundColor: habit.colorSwatch, borderColor: habit.colorSwatch } : undefined}
        >
          {isCompleted && <Check className="h-4 w-4 stroke-[2.5]" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4
              onClick={() => onToggle(habit.id)}
              className={`text-sm font-medium leading-snug cursor-pointer select-none transition-colors ${
                isCompleted ? 'line-through text-[#122B2A]/45 font-normal' : 'text-[#122B2A]'
              }`}
            >
              {habit.title}
            </h4>

            {habit.category && (
              <span className="text-[11px] font-medium text-[#34564D] bg-[#E8E1D5]/40 px-2 py-0.5 rounded-md">
                {CATEGORY_NAMES[habit.category] || habit.category}
              </span>
            )}

            {habit.isSingleDay && (
              <span className="inline-flex items-center gap-1 text-[10px] text-[#A26752] bg-[#A26752]/10 px-1.5 py-0.5 rounded font-mono">
                <Calendar className="h-3 w-3" />
                Single Day
              </span>
            )}
          </div>

          {habit.description && (
            <p
              className={`mt-1 text-xs leading-relaxed ${
                isCompleted ? 'text-[#122B2A]/40 line-through' : 'text-[#122B2A]/70'
              }`}
            >
              {habit.description}
            </p>
          )}

          {/* Numeric Tracking Controls & Progress Bar */}
          {isNumeric && (
            <div className="mt-3 space-y-1.5 bg-[#F7F5EF] p-2.5 rounded-xl border border-[#E8E1D5]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-xs font-semibold text-[#122B2A] flex items-center gap-1">
                  <Hash className="h-3.5 w-3.5 text-[#34564D]" />
                  <span>
                    {currentVal} / {targetVal} {habit.unit || 'units'}
                  </span>
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleDecrement}
                    disabled={currentVal <= 0}
                    className="p-1 rounded-md bg-white border border-[#E8E1D5] hover:bg-[#E8E1D5]/50 disabled:opacity-30 text-[#122B2A] cursor-pointer"
                    title="Decrease by 1"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={handleIncrement}
                    className="p-1 rounded-md bg-white border border-[#E8E1D5] hover:bg-[#E8E1D5]/50 text-[#122B2A] cursor-pointer"
                    title="Increase by 1"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="h-2 w-full rounded-full bg-[#E8E1D5] overflow-hidden">
                <div
                  className="h-full transition-all duration-300 rounded-full"
                  style={{
                    width: `${progressPercent}%`,
                    backgroundColor: swatchColor,
                  }}
                />
              </div>
            </div>
          )}

          {/* Unboxed Metadata (Zero-Pill Discipline with Nordic Forest tones) */}
          <div className="mt-2.5 flex items-center gap-2 text-xs text-[#122B2A]/60 select-none flex-wrap">
            <span className="font-medium text-[#34564D]">
              {blockLabelMap[habit.block] || habit.block}
            </span>
            <span aria-hidden="true" className="text-[#E8E1D5]">·</span>
            <span className="capitalize">{habit.frequency}</span>
            {habit.streak > 0 && (
              <>
                <span aria-hidden="true" className="text-[#E8E1D5]">·</span>
                <span className="inline-flex items-center gap-1 font-mono text-[#BBA58D] font-medium">
                  <Flame className="h-3.5 w-3.5 text-[#BBA58D] shrink-0" />
                  <span>{habit.streak} {habit.streak === 1 ? 'day' : 'days'}</span>
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Delete Trigger */}
      <button
        onClick={() => onDeleteRequest(habit)}
        aria-label={`Delete ${habit.title}`}
        className="opacity-70 sm:opacity-0 group-hover:opacity-100 p-2 text-[#122B2A]/40 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all focus:opacity-100 cursor-pointer self-end sm:self-start"
        title="Remove habit options"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
};
