import React, { useState, useMemo } from 'react';
import { Flame, CheckCircle2, Trophy, Sparkles } from 'lucide-react';
import { Habit, DailyReflection } from '../types';
import { addDays, formatDisplayDate, getTodayString, parseLocalDate } from '../utils/dateUtils';
import { isHabitActiveOnDate } from '../services/habitService';

interface StreakHeatmapProps {
  habits: Habit[];
  reflections: DailyReflection[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

interface HeatmapDay {
  date: string;
  dayOfWeek: number; // 0 = Mon, 6 = Sun
  month: string;
  dayNumber: number;
  completedCount: number;
  totalCount: number;
  completionRate: number; // 0 - 100
  isToday: boolean;
  reflection?: DailyReflection;
}

export const StreakHeatmap: React.FC<StreakHeatmapProps> = ({
  habits,
  reflections,
  selectedDate,
  onSelectDate,
}) => {
  const [selectedHabitId, setSelectedHabitId] = useState<string>('all');
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);

  // Pre-index reflections by date
  const reflectionMap = useMemo(() => {
    const map = new Map<string, DailyReflection>();
    reflections.forEach((r) => map.set(r.date, r));
    return map;
  }, [reflections]);

  // Compute 16 weeks (112 days) leading up to today, aligned to complete weeks
  const { weeks, activeDaysCount, currentStreak, longestStreak } = useMemo(() => {
    const todayStr = getTodayString();
    const todayDate = parseLocalDate(todayStr);

    // Find end of current week (Sunday)
    // Sunday in JS getDay() is 0. If Monday is 1, Sunday is 7.
    const dayOfWeek = todayDate.getDay(); // 0 is Sun, 1 is Mon... 6 is Sat
    const daysUntilEndOfWeek = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
    const endOfWeekDateStr = addDays(todayStr, daysUntilEndOfWeek);

    const totalDays = 16 * 7; // 16 weeks = 112 days
    const startDateStr = addDays(endOfWeekDateStr, -(totalDays - 1));

    const activeHabitFilter = selectedHabitId === 'all'
      ? null
      : habits.find((h) => h.id === selectedHabitId);

    const allDays: HeatmapDay[] = [];
    let runningStreak = 0;
    let maxStreak = 0;
    let activeDays = 0;

    for (let i = 0; i < totalDays; i++) {
      const dateStr = addDays(startDateStr, i);
      const d = parseLocalDate(dateStr);
      // Normalized: 0 = Mon, 1 = Tue, ..., 6 = Sun
      const dow = (d.getDay() + 6) % 7;

      let totalCount = 0;
      let completedCount = 0;

      if (activeHabitFilter) {
        if (isHabitActiveOnDate(activeHabitFilter, dateStr)) {
          totalCount = 1;
          if (activeHabitFilter.completedDates.includes(dateStr)) {
            completedCount = 1;
          }
        }
      } else {
        const scheduled = habits.filter((h) => isHabitActiveOnDate(h, dateStr));
        totalCount = scheduled.length;
        completedCount = scheduled.filter((h) => h.completedDates.includes(dateStr)).length;
      }

      const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
      if (completedCount > 0) {
        activeDays++;
        runningStreak++;
        if (runningStreak > maxStreak) maxStreak = runningStreak;
      } else {
        runningStreak = 0;
      }

      allDays.push({
        date: dateStr,
        dayOfWeek: dow,
        month: d.toLocaleDateString('en-US', { month: 'short' }),
        dayNumber: d.getDate(),
        completedCount,
        totalCount,
        completionRate,
        isToday: dateStr === todayStr,
        reflection: reflectionMap.get(dateStr),
      });
    }

    // Group into columns of 7 days (Monday to Sunday)
    const groupedWeeks: HeatmapDay[][] = [];
    for (let w = 0; w < 16; w++) {
      groupedWeeks.push(allDays.slice(w * 7, (w + 1) * 7));
    }

    // Calculate current streak from today backwards
    let curr = 0;
    let checkDate = todayStr;
    const isCompletedOn = (dt: string) => {
      if (activeHabitFilter) {
        return activeHabitFilter.completedDates.includes(dt);
      }
      return habits.some((h) => h.completedDates.includes(dt));
    };

    if (!isCompletedOn(checkDate)) {
      checkDate = addDays(todayStr, -1);
    }
    while (isCompletedOn(checkDate)) {
      curr++;
      checkDate = addDays(checkDate, -1);
    }

    return {
      weeks: groupedWeeks,
      activeDaysCount: activeDays,
      currentStreak: curr,
      longestStreak: maxStreak,
    };
  }, [habits, reflections, selectedHabitId, reflectionMap]);

  // Color mapper based on completion rate
  const getCellColor = (rate: number, total: number) => {
    if (total === 0) return 'bg-[#E8E1D5]/40 border-[#E8E1D5]/40';
    if (rate === 0) return 'bg-[#E8E1D5] border-[#BBA58D]/60';
    if (rate < 40) return 'bg-[#BBA58D] border-[#BBA58D] text-white';
    if (rate < 70) return 'bg-[#ABBBA0] border-[#ABBBA0] text-[#122B2A]';
    if (rate < 90) return 'bg-[#34564D] border-[#34564D] text-white';
    return 'bg-[#122B2A] border-[#122B2A] text-white'; // Deep Pine
  };

  const dayLabels = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];

  return (
    <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-2xs space-y-5">
      {/* Header and Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E1D5] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold tracking-tight text-[#122B2A]">
              Visual Study & Habit Heatmap
            </h3>
            <span className="text-[11px] font-mono text-[#34564D] bg-[#E8E1D5]/60 px-2 py-0.5 rounded-md border border-[#BBA58D]">
              16 Weeks
            </span>
          </div>
          <p className="text-xs text-[#122B2A]/65 mt-0.5">
            Consistent micro-habits compound into academic mastery. Tap any square to jump to that day.
          </p>
        </div>

        {/* Habit selector dropdown */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label className="text-xs text-[#122B2A]/60 font-medium">Filter:</label>
          <select
            value={selectedHabitId}
            onChange={(e) => setSelectedHabitId(e.target.value)}
            className="rounded-xl border border-[#E8E1D5] bg-white px-3 py-1.5 text-xs text-[#122B2A] focus:border-[#122B2A] focus:outline-none cursor-pointer"
          >
            <option value="all">All Combined Habits</option>
            {habits.map((h) => (
              <option key={h.id} value={h.id}>
                {h.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick KPI Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#E8E1D5] bg-[#E8E1D5]/30 p-3">
          <span className="text-[11px] text-[#122B2A]/60 block font-medium">Current Streak</span>
          <div className="flex items-center gap-1.5 mt-1">
            <Flame className="h-4 w-4 text-[#BBA58D]" />
            <span className="text-lg font-bold font-mono text-[#122B2A] tabular-nums">
              {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E1D5] bg-[#E8E1D5]/30 p-3">
          <span className="text-[11px] text-[#122B2A]/60 block font-medium">Longest Streak</span>
          <div className="flex items-center gap-1.5 mt-1">
            <Trophy className="h-4 w-4 text-[#BBA58D]" />
            <span className="text-lg font-bold font-mono text-[#122B2A] tabular-nums">
              {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E1D5] bg-[#E8E1D5]/30 p-3">
          <span className="text-[11px] text-[#122B2A]/60 block font-medium">Active Study Days</span>
          <div className="flex items-center gap-1.5 mt-1">
            <CheckCircle2 className="h-4 w-4 text-[#122B2A]" />
            <span className="text-lg font-bold font-mono text-[#122B2A] tabular-nums">
              {activeDaysCount} <span className="text-xs font-normal text-[#122B2A]/50">/ 112</span>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#E8E1D5] bg-[#E8E1D5]/30 p-3">
          <span className="text-[11px] text-[#122B2A]/60 block font-medium">Consistency</span>
          <div className="flex items-center gap-1.5 mt-1">
            <Sparkles className="h-4 w-4 text-[#34564D]" />
            <span className="text-lg font-bold font-mono text-[#122B2A] tabular-nums">
              {Math.round((activeDaysCount / 112) * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Heatmap Grid Container */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-[560px]">
          {/* Month Header Row */}
          <div className="flex ml-8 mb-1.5 text-[10px] text-[#34564D] font-mono">
            {weeks.map((week, idx) => {
              const firstDay = week[0];
              const showMonth = firstDay.dayNumber <= 7 || idx === 0;
              return (
                <div key={idx} className="w-3.5 mr-1 text-left truncate">
                  {showMonth ? firstDay.month : ''}
                </div>
              );
            })}
          </div>

          {/* Grid Rows: 7 days of week */}
          <div className="flex gap-1">
            {/* Day of Week Labels */}
            <div className="flex flex-col gap-1 w-7 text-[10px] font-mono text-[#122B2A]/50 pt-0.5 select-none">
              {dayLabels.map((label, idx) => (
                <div key={idx} className="h-3.5 leading-none text-right pr-1">
                  {label}
                </div>
              ))}
            </div>

            {/* Weeks Columns */}
            <div className="flex gap-1">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1">
                  {week.map((day) => {
                    const isSelected = day.date === selectedDate;
                    const cellColor = getCellColor(day.completionRate, day.totalCount);

                    return (
                      <button
                        key={day.date}
                        type="button"
                        onClick={() => onSelectDate(day.date)}
                        onMouseEnter={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        className={`h-3.5 w-3.5 rounded-xs border transition-transform duration-100 cursor-pointer ${cellColor} ${
                          isSelected
                            ? 'ring-2 ring-[#122B2A] scale-125 z-10'
                            : 'hover:scale-125 hover:z-10'
                        } ${day.isToday ? 'border-[#34564D] font-bold' : ''}`}
                        title={`${day.date}: ${day.completionRate}% completed`}
                        aria-label={`${day.date}: ${day.completionRate}% completed`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tooltip & Legend Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E8E1D5] text-xs">
        {/* Dynamic Hover Tooltip Info */}
        <div className="min-h-5 text-xs text-[#122B2A]">
          {hoveredDay ? (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-[#122B2A]">
                {formatDisplayDate(hoveredDay.date, { weekday: 'short', month: 'short', day: 'numeric' })}:
              </span>
              <span className="font-mono text-[#34564D]">
                {hoveredDay.completedCount} of {hoveredDay.totalCount} completed ({hoveredDay.completionRate}%)
              </span>
              {hoveredDay.reflection && (
                <span className="text-[#122B2A]/70 font-mono">
                  · Mood: {hoveredDay.reflection.mood}/10 · Focus: {hoveredDay.reflection.focus}/10
                </span>
              )}
            </div>
          ) : (
            <span className="text-[#122B2A]/50 italic">
              Hover over any square for daily completion details.
            </span>
          )}
        </div>

        {/* Heatmap Color Scale Legend */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto text-[11px] text-[#122B2A]/60 font-mono">
          <span>Less</span>
          <div className="h-3 w-3 rounded-xs bg-[#E8E1D5] border border-[#BBA58D]/60" title="0%" />
          <div className="h-3 w-3 rounded-xs bg-[#BBA58D] border border-[#BBA58D]" title="1-39%" />
          <div className="h-3 w-3 rounded-xs bg-[#ABBBA0] border border-[#ABBBA0]" title="40-69%" />
          <div className="h-3 w-3 rounded-xs bg-[#34564D] border border-[#34564D]" title="70-89%" />
          <div className="h-3 w-3 rounded-xs bg-[#122B2A] border border-[#122B2A]" title="90-100%" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
};
