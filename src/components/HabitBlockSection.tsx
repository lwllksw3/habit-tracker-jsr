import React from 'react';
import { Sun, Target, Moon, Plus } from 'lucide-react';
import { Habit, HabitBlock } from '../types';
import { HabitCard } from './HabitCard';

interface HabitBlockSectionProps {
  block: HabitBlock;
  habits: Habit[];
  selectedDate: string;
  onToggleHabit: (habitId: string) => void;
  onDeleteRequest: (habit: Habit) => void;
  onAddHabitInBlock: (block: HabitBlock) => void;
  onUpdateNumericProgress?: (habitId: string, newProgress: number) => void;
}

const BLOCK_META: Record<
  HabitBlock,
  {
    title: string;
    timeframe: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    bgColor: string;
  }
> = {
  morning: {
    title: 'Morning Kickoff',
    timeframe: '06:00 – 10:00',
    description: 'Circadian calibration, state setting, and day prioritization.',
    icon: Sun,
    accentColor: 'text-[#BBA58D]',
    bgColor: 'bg-[#E8E1D5]/40',
  },
  deep_work: {
    title: 'Deep Work Execution',
    timeframe: '10:00 – 17:00',
    description: 'High-cognitive leverage blocks, code craftsmanship, and focused output.',
    icon: Target,
    accentColor: 'text-[#34564D]',
    bgColor: 'bg-[#E8E1D5]/40',
  },
  evening: {
    title: 'Evening Wind-Down',
    timeframe: '17:00 – 22:00',
    description: 'Workstation shutdown, reflection journal, and restorative sleep prep.',
    icon: Moon,
    accentColor: 'text-[#122B2A]',
    bgColor: 'bg-[#E8E1D5]/40',
  },
};

export const HabitBlockSection: React.FC<HabitBlockSectionProps> = ({
  block,
  habits,
  selectedDate,
  onToggleHabit,
  onDeleteRequest,
  onAddHabitInBlock,
  onUpdateNumericProgress,
}) => {
  const meta = BLOCK_META[block];
  const Icon = meta.icon;

  const completedCount = habits.filter((h) => h.completedDates.includes(selectedDate)).length;
  const totalCount = habits.length;
  const isAllDone = totalCount > 0 && completedCount === totalCount;

  return (
    <section className="space-y-3">
      {/* Block Header */}
      <div className="flex items-end justify-between border-b border-[#E8E1D5] pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${meta.bgColor} border border-[#E8E1D5] text-[#122B2A] shadow-2xs`}>
            <Icon className={`h-4 w-4 ${meta.accentColor}`} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold tracking-tight text-[#122B2A]">
                {meta.title}
              </h3>
              <span className="text-xs text-[#122B2A]/50 font-mono">
                {meta.timeframe}
              </span>
            </div>
            <p className="text-xs text-[#122B2A]/60 hidden sm:block">
              {meta.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="text-xs font-mono tabular-nums text-[#122B2A]/60">
            <span className={isAllDone ? 'font-semibold text-[#122B2A]' : 'text-[#122B2A] font-medium'}>
              {completedCount}
            </span>
            <span className="text-[#122B2A]/40">/{totalCount} done</span>
          </span>

          <button
            onClick={() => onAddHabitInBlock(block)}
            className="flex items-center gap-1 text-xs font-medium text-[#122B2A]/80 hover:text-[#122B2A] hover:bg-[#E8E1D5]/50 px-2.5 py-1 rounded-lg border border-transparent hover:border-[#E8E1D5] transition-colors cursor-pointer"
            title={`Add habit to ${meta.title}`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>

      {/* Habit List */}
      {habits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E8E1D5] p-6 text-center bg-white/50">
          <p className="text-xs text-[#122B2A]/60">No habits scheduled in this block for this date.</p>
          <button
            onClick={() => onAddHabitInBlock(block)}
            className="mt-2 text-xs font-semibold text-[#122B2A] hover:underline cursor-pointer"
          >
            + Create a {meta.title.toLowerCase()} habit
          </button>
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-1">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              selectedDate={selectedDate}
              isCompleted={habit.completedDates.includes(selectedDate)}
              onToggle={onToggleHabit}
              onDeleteRequest={onDeleteRequest}
              onUpdateNumericProgress={onUpdateNumericProgress}
            />
          ))}
        </div>
      )}
    </section>
  );
};
