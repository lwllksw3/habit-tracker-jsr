import React, { useState, useMemo } from 'react';
import { TrendingUp, Flame, CheckCircle, Brain, Sparkles } from 'lucide-react';
import { Habit, DailyReflection, DayMetricPoint } from '../types';
import { addDays, formatDisplayDate, getTodayString } from '../utils/dateUtils';
import { isHabitActiveOnDate } from '../services/habitService';
import { StreakHeatmap } from './StreakHeatmap';

interface ProgressChartsProps {
  habits: Habit[];
  reflections: DailyReflection[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export const ProgressCharts: React.FC<ProgressChartsProps> = ({
  habits,
  reflections,
  selectedDate,
  onSelectDate,
}) => {
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(14);
  const [hoveredPoint, setHoveredPoint] = useState<DayMetricPoint | null>(null);

  // Compute daily metrics for the selected window using local date math & startDate/archivedFromDate scoping
  const dailyPoints = useMemo(() => {
    const points: DayMetricPoint[] = [];
    const todayStr = getTodayString();

    const reflectionMap = new Map<string, DailyReflection>();
    reflections.forEach((r) => reflectionMap.set(r.date, r));

    for (let i = rangeDays - 1; i >= 0; i--) {
      const dateStr = addDays(todayStr, -i);

      const scheduledHabits = habits.filter((h) => isHabitActiveOnDate(h, dateStr));
      const totalCount = scheduledHabits.length;
      const completedCount = scheduledHabits.filter((h) => h.completedDates.includes(dateStr)).length;
      const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

      const reflection = reflectionMap.get(dateStr);

      points.push({
        date: dateStr,
        dayLabel: formatDisplayDate(dateStr, { weekday: 'short', month: 'numeric', day: 'numeric' }),
        isToday: i === 0,
        completionRate,
        completedCount,
        totalCount,
        mood: reflection?.mood,
        energy: reflection?.energy,
        focus: reflection?.focus,
      });
    }

    return points;
  }, [habits, reflections, rangeDays]);

  // Aggregate stats
  const aggregateStats = useMemo(() => {
    const totalPossible = dailyPoints.reduce((acc, p) => acc + p.totalCount, 0);
    const totalCompleted = dailyPoints.reduce((acc, p) => acc + p.completedCount, 0);
    const averageRate = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

    const blockStats = {
      morning: { completed: 0, total: 0 },
      deep_work: { completed: 0, total: 0 },
      evening: { completed: 0, total: 0 },
    };

    dailyPoints.forEach((point) => {
      habits.forEach((h) => {
        if (!isHabitActiveOnDate(h, point.date)) return;
        blockStats[h.block].total += 1;
        if (h.completedDates.includes(point.date)) {
          blockStats[h.block].completed += 1;
        }
      });
    });

    const morningRate =
      blockStats.morning.total > 0
        ? Math.round((blockStats.morning.completed / blockStats.morning.total) * 100)
        : 0;
    const deepWorkRate =
      blockStats.deep_work.total > 0
        ? Math.round((blockStats.deep_work.completed / blockStats.deep_work.total) * 100)
        : 0;
    const eveningRate =
      blockStats.evening.total > 0
        ? Math.round((blockStats.evening.completed / blockStats.evening.total) * 100)
        : 0;

    const daysWithReflection = dailyPoints.filter((p) => p.mood !== undefined);
    const avgMood =
      daysWithReflection.length > 0
        ? (daysWithReflection.reduce((acc, p) => acc + (p.mood || 0), 0) / daysWithReflection.length).toFixed(1)
        : '—';
    const avgFocus =
      daysWithReflection.length > 0
        ? (daysWithReflection.reduce((acc, p) => acc + (p.focus || 0), 0) / daysWithReflection.length).toFixed(1)
        : '—';

    return {
      averageRate,
      totalCompleted,
      morningRate,
      deepWorkRate,
      eveningRate,
      avgMood,
      avgFocus,
      daysLogged: daysWithReflection.length,
    };
  }, [dailyPoints, habits]);

  // SVG Chart Geometry
  const svgWidth = 720;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 30;
  const chartWidth = svgWidth - paddingX * 2;
  const chartHeight = svgHeight - paddingY * 2;

  const pointsCount = dailyPoints.length;
  const getX = (index: number) => paddingX + (index / (pointsCount - 1 || 1)) * chartWidth;
  const getY = (val: number) => paddingY + chartHeight - (val / 100) * chartHeight;

  const pathCoordinates = dailyPoints.map((p, idx) => ({
    x: getX(idx),
    y: getY(p.completionRate),
    point: p,
  }));

  const linePathD = pathCoordinates.reduce(
    (acc, curr, idx) => (idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`),
    ''
  );

  const areaPathD =
    pathCoordinates.length > 0
      ? `${linePathD} L ${pathCoordinates[pathCoordinates.length - 1].x} ${getY(0)} L ${pathCoordinates[0].x} ${getY(0)} Z`
      : '';

  const activeHabits = habits.filter((h) => !h.archived);

  return (
    <div className="space-y-6">
      {/* Top Header & Range Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E1D5] pb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#122B2A]">
            Progress & Performance Velocity
          </h2>
          <p className="text-xs text-[#122B2A]/70">
            Habit completion trends, time-block adherence, and reflection correlations.
          </p>
        </div>

        {/* Segmented Controls for Range */}
        <div className="flex items-center gap-1 p-1 bg-[#E8E1D5]/40 border border-[#E8E1D5] rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setRangeDays(7)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              rangeDays === 7 ? 'bg-[#122B2A] text-[#F7F5EF] shadow-xs' : 'text-[#122B2A]/70 hover:text-[#122B2A]'
            }`}
          >
            7 Days
          </button>
          <button
            onClick={() => setRangeDays(14)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              rangeDays === 14 ? 'bg-[#122B2A] text-[#F7F5EF] shadow-xs' : 'text-[#122B2A]/70 hover:text-[#122B2A]'
            }`}
          >
            14 Days
          </button>
          <button
            onClick={() => setRangeDays(30)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              rangeDays === 30 ? 'bg-[#122B2A] text-[#F7F5EF] shadow-xs' : 'text-[#122B2A]/70 hover:text-[#122B2A]'
            }`}
          >
            30 Days
          </button>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#122B2A]/60">
            <span>Window Average</span>
            <TrendingUp className="h-4 w-4 text-[#122B2A]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-[#122B2A] tabular-nums">
            {aggregateStats.averageRate}%
          </div>
          <div className="mt-1 text-[11px] text-[#34564D] font-mono">
            Past {rangeDays} days
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#122B2A]/60">
            <span>Completions</span>
            <CheckCircle className="h-4 w-4 text-[#122B2A]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-[#122B2A] tabular-nums">
            {aggregateStats.totalCompleted}
          </div>
          <div className="mt-1 text-[11px] text-[#122B2A]/50 font-mono">
            Habit checkmarks
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#122B2A]/60">
            <span>Avg Deep Focus</span>
            <Brain className="h-4 w-4 text-[#34564D]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-[#122B2A] tabular-nums">
            {aggregateStats.avgFocus}
            <span className="text-xs text-[#122B2A]/40 font-normal ml-1">/ 10</span>
          </div>
          <div className="mt-1 text-[11px] text-[#34564D] font-mono">
            Reflection focus
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-[#122B2A]/60">
            <span>Avg Daily Mood</span>
            <Sparkles className="h-4 w-4 text-[#BBA58D]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tracking-tight text-[#122B2A] tabular-nums">
            {aggregateStats.avgMood}
            <span className="text-xs text-[#122B2A]/40 font-normal ml-1">/ 10</span>
          </div>
          <div className="mt-1 text-[11px] text-[#122B2A]/50 font-mono">
            {aggregateStats.daysLogged} days logged
          </div>
        </div>
      </div>

      {/* Visual Study & Habit Heatmap */}
      <StreakHeatmap
        habits={habits}
        reflections={reflections}
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
      />

      {/* Chart Section: Daily Completion Trajectory */}
      <div className="rounded-2xl border border-[#E8E1D5] bg-white p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[#122B2A]">
              Daily Completion Velocity
            </h3>
            <p className="text-xs text-[#122B2A]/60">
              Tap or hover over points to inspect daily metrics or jump to that day.
            </p>
          </div>
          {hoveredPoint && (
            <div className="text-xs font-mono text-[#122B2A] bg-[#E8E1D5]/50 px-3 py-1.5 rounded-lg border border-[#E8E1D5] self-start sm:self-auto">
              <span className="font-semibold text-[#122B2A]">{hoveredPoint.dayLabel}:</span>{' '}
              {hoveredPoint.completionRate}% ({hoveredPoint.completedCount}/{hoveredPoint.totalCount})
              {hoveredPoint.focus !== undefined && ` · Focus: ${hoveredPoint.focus}/10`}
            </div>
          )}
        </div>

        {/* SVG Curve Chart */}
        <div className="w-full overflow-x-auto pb-1">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full min-w-[460px] h-52 sm:h-56 select-none"
          >
            {/* Gridlines */}
            {[0, 25, 50, 75, 100].map((level) => {
              const y = getY(level);
              return (
                <g key={level}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={svgWidth - paddingX}
                    y2={y}
                    stroke="#E8E1D5"
                    strokeOpacity={level === 0 ? '0.9' : '0.45'}
                    strokeDasharray={level === 0 ? '0' : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x={paddingX - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fill="#34564D"
                    fontFamily="monospace"
                  >
                    {level}%
                  </text>
                </g>
              );
            })}

            {/* Area Fill */}
            <path d={areaPathD} fill="rgba(18, 43, 42, 0.08)" />

            {/* Main Trajectory Line */}
            <path
              d={linePathD}
              fill="none"
              stroke="#122B2A"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data Points */}
            {pathCoordinates.map(({ x, y, point }, idx) => {
              const isSelected = point.date === selectedDate;
              const isHovered = hoveredPoint?.date === point.date;

              return (
                <g
                  key={point.date}
                  className="cursor-pointer"
                  onClick={() => onSelectDate(point.date)}
                  onMouseEnter={() => setHoveredPoint(point)}
                  onMouseLeave={() => setHoveredPoint(null)}
                >
                  <circle cx={x} cy={y} r="14" fill="transparent" />

                  {isSelected && (
                    <circle
                      cx={x}
                      cy={y}
                      r="8"
                      fill="none"
                      stroke="#34564D"
                      strokeWidth="1.5"
                      strokeDasharray="2 2"
                    />
                  )}

                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered || isSelected ? 5 : 3.5}
                    fill={isHovered ? '#34564D' : '#F7F5EF'}
                    stroke="#122B2A"
                    strokeWidth="2"
                    className="transition-all duration-150"
                  />

                  {(rangeDays <= 14 || idx % 3 === 0 || idx === pointsCount - 1) && (
                    <text
                      x={x}
                      y={svgHeight - 10}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill={isSelected ? '#122B2A' : '#122B2A'}
                      fillOpacity={isSelected ? '1' : '0.55'}
                      fontWeight={isSelected ? '700' : '400'}
                      fontFamily="monospace"
                    >
                      {point.date.slice(5)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Time-Block Adherence */}
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[#122B2A]">
              Time-Block Execution Rates
            </h3>
            <p className="text-xs text-[#122B2A]/60">
              Comparative reliability across morning, deep work, and evening blocks.
            </p>
          </div>

          <div className="space-y-3.5 pt-1">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-[#122B2A]">Morning Kickoff (06:00 - 10:00)</span>
                <span className="font-mono tabular-nums text-[#BBA58D] font-semibold">
                  {aggregateStats.morningRate}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8E1D5]">
                <div
                  className="h-full bg-[#BBA58D] transition-all duration-500 ease-out"
                  style={{ width: `${aggregateStats.morningRate}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-[#122B2A]">Deep Work Execution (10:00 - 17:00)</span>
                <span className="font-mono tabular-nums text-[#34564D] font-semibold">
                  {aggregateStats.deepWorkRate}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8E1D5]">
                <div
                  className="h-full bg-[#34564D] transition-all duration-500 ease-out"
                  style={{ width: `${aggregateStats.deepWorkRate}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-[#122B2A]">Evening Wind-Down (17:00 - 22:00)</span>
                <span className="font-mono tabular-nums text-[#122B2A] font-semibold">
                  {aggregateStats.eveningRate}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8E1D5]">
                <div
                  className="h-full bg-[#122B2A] transition-all duration-500 ease-out"
                  style={{ width: `${aggregateStats.eveningRate}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Consistency Matrix */}
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 shadow-2xs space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-[#122B2A]">
              Habit Consistency Matrix
            </h3>
            <p className="text-xs text-[#122B2A]/60">
              Active habit execution over the last 10 days.
            </p>
          </div>

          {activeHabits.length === 0 ? (
            <p className="text-xs text-[#122B2A]/50 py-6 text-center">No active habits yet.</p>
          ) : (
            <div className="divide-y divide-[#E8E1D5] max-h-56 overflow-y-auto pr-1">
              {activeHabits.slice(0, 6).map((h) => (
                <div key={h.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[#122B2A] truncate">
                      {h.title}
                    </div>
                    <div className="text-[11px] text-[#34564D] capitalize">
                      {h.block.replace('_', ' ')}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {dailyPoints.slice(-10).map((pt) => {
                      const active = isHabitActiveOnDate(h, pt.date);
                      const done = h.completedDates.includes(pt.date);
                      return (
                        <div
                          key={pt.date}
                          title={`${pt.date}: ${!active ? 'Not scheduled' : done ? 'Completed' : 'Missed'}`}
                          className={`h-4 w-2 rounded-xs transition-colors ${
                            !active
                              ? 'bg-transparent border border-[#E8E1D5]'
                              : done
                              ? 'bg-[#122B2A]'
                              : 'bg-[#E8E1D5]'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1 font-mono text-xs text-[#BBA58D] shrink-0 w-12 justify-end">
                    <Flame className="h-3 w-3 text-[#BBA58D]" />
                    <span>{h.streak}d</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
