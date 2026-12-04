import React, { useState } from 'react';
import {
  Sparkles,
  GraduationCap,
  AlertCircle,
  Plus,
  Check,
  RefreshCw,
  Lightbulb,
} from 'lucide-react';
import { Habit, DailyReflection, HabitBlock, HabitFrequency } from '../types';
import { addDays, getTodayString, parseLocalDate } from '../utils/dateUtils';
import { isHabitActiveOnDate } from '../services/habitService';

interface AICoachViewProps {
  habits: Habit[];
  reflections: DailyReflection[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onAdoptMicroHabit: (habitData: {
    title: string;
    description: string;
    block: HabitBlock;
    frequency: HabitFrequency;
    archived: boolean;
    startDate: string;
  }) => Promise<void>;
}

interface PatternItem {
  habitTitle: string;
  dayOfWeekPattern: string;
  insight: string;
  severity: 'high' | 'medium' | 'low';
}

interface RecoveryScheduleItem {
  day: string;
  habitTitle: string;
  timeBlock: 'morning' | 'deep_work' | 'evening';
  action: string;
  durationMinutes: number;
  rationale: string;
}

interface MicroHabitItem {
  title: string;
  block: 'morning' | 'deep_work' | 'evening';
  frequency: 'daily' | 'weekdays' | 'weekends';
  description: string;
  rationale: string;
}

interface CoachAnalysisResult {
  diagnosticSummary: string;
  patternsIdentified: PatternItem[];
  recoverySchedule: RecoveryScheduleItem[];
  microHabits: MicroHabitItem[];
  motivationalTip: string;
}

export const AICoachView: React.FC<AICoachViewProps> = ({
  habits,
  reflections,
  selectedDate,
  onSelectDate,
  onAdoptMicroHabit,
}) => {
  const [studentGoal, setStudentGoal] = useState(
    'Eliminate mid-week drop-offs and recover missed study habits (Math, Revision & Coding)'
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<CoachAnalysisResult | null>(null);
  const [adoptedIndices, setAdoptedIndices] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);

  // Compute missed days info for AI prompt
  const getMissedDaysContext = () => {
    const todayStr = getTodayString();
    const missedByDayOfWeek: Record<string, { totalScheduled: number; missed: number }> = {
      Sunday: { totalScheduled: 0, missed: 0 },
      Monday: { totalScheduled: 0, missed: 0 },
      Tuesday: { totalScheduled: 0, missed: 0 },
      Wednesday: { totalScheduled: 0, missed: 0 },
      Thursday: { totalScheduled: 0, missed: 0 },
      Friday: { totalScheduled: 0, missed: 0 },
      Saturday: { totalScheduled: 0, missed: 0 },
    };

    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    for (let i = 0; i < 21; i++) {
      const dt = addDays(todayStr, -i);
      const d = parseLocalDate(dt);
      const dayName = days[d.getDay()];

      habits.forEach((h) => {
        if (!isHabitActiveOnDate(h, dt)) return;

        missedByDayOfWeek[dayName].totalScheduled += 1;
        if (!h.completedDates.includes(dt)) {
          missedByDayOfWeek[dayName].missed += 1;
        }
      });
    }

    return missedByDayOfWeek;
  };

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    setError(null);

    const missedDaysInfo = getMissedDaysContext();

    try {
      const res = await fetch('/api/coach/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          habits: habits.map((h) => ({
            id: h.id,
            title: h.title,
            block: h.block,
            frequency: h.frequency,
            streak: h.streak,
            totalCompletions: h.completedDates.length,
            completedDates: h.completedDates.slice(-14),
          })),
          reflections: reflections.slice(0, 10).map((r) => ({
            date: r.date,
            mood: r.mood,
            energy: r.energy,
            focus: r.focus,
            bottlenecks: r.bottlenecks,
            wins: r.wins,
          })),
          missedDaysInfo,
          studentGoal,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server returned ${res.status}`);
      }

      const result: CoachAnalysisResult = await res.json();
      setAnalysis(result);
      setAdoptedIndices(new Set());
    } catch (err: any) {
      console.error('Coach analysis failed:', err);
      setError(
        err?.message ||
          'Could not run AI analysis. Please verify your connection and server configuration.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAdopt = async (micro: MicroHabitItem, index: number) => {
    try {
      await onAdoptMicroHabit({
        title: micro.title,
        description: `${micro.description} (${micro.rationale})`,
        block: micro.block,
        frequency: micro.frequency,
        archived: false,
        startDate: getTodayString(),
      });
      setAdoptedIndices((prev) => new Set([...prev, index]));
    } catch (err) {
      console.error('Failed to adopt micro-habit:', err);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#122B2A] text-[#F7F5EF] shadow-xs shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-[#34564D] uppercase tracking-wider block font-medium">
                  AI-Powered Guidance
                </span>
                <span className="text-[10px] bg-[#E8E1D5]/50 text-[#122B2A] px-2 py-0.5 rounded-full border border-[#BBA58D] font-semibold">
                  Student Study Coach
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#122B2A]">
                Habit Friction Diagnostics & Recovery Planner
              </h2>
              <p className="text-xs text-[#122B2A]/70 mt-1 max-w-2xl leading-relaxed">
                Gemini analyzes your completion history to pinpoint why study sessions drop off (such as skipping math revision on Tuesdays) and formulates an actionable recovery schedule.
              </p>
            </div>
          </div>
        </div>

        {/* Goal input & Action bar */}
        <div className="pt-2 border-t border-[#E8E1D5] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="flex-1">
            <label className="block text-[11px] font-medium text-[#122B2A]/70 mb-1">
              Current Academic Goal or Focus Subject:
            </label>
            <input
              type="text"
              value={studentGoal}
              onChange={(e) => setStudentGoal(e.target.value)}
              placeholder="e.g. Master Calculus & Physics without mid-week burnout"
              className="w-full rounded-xl border border-[#E8E1D5] bg-[#F7F5EF] px-3.5 py-2 text-xs text-[#122B2A] placeholder:text-[#122B2A]/40 focus:border-[#122B2A] focus:outline-none"
            />
          </div>

          <button
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#F7F5EF] bg-[#122B2A] hover:bg-[#34564D] rounded-xl transition-all shadow-xs disabled:opacity-50 sm:self-end cursor-pointer"
          >
            {analyzing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Diagnosing Habits...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-[#BBA58D]" />
                <span>{analysis ? 'Re-Analyze Routine' : 'Analyze Missed Habits'}</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Executive Diagnostic Summary */}
          <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#122B2A] uppercase tracking-wider font-mono">
              <Lightbulb className="h-4 w-4 text-[#34564D]" />
              <span>Coach Diagnostic Assessment</span>
            </div>
            <p className="text-xs sm:text-sm text-[#122B2A] leading-relaxed">
              {analysis.diagnosticSummary}
            </p>

            {/* Motivational Science Tip */}
            <div className="rounded-xl border border-[#E8E1D5] bg-[#E8E1D5]/30 p-3.5 flex items-start gap-2.5">
              <Sparkles className="h-4 w-4 text-[#34564D] shrink-0 mt-0.5" />
              <div className="text-xs text-[#122B2A]/85">
                <span className="font-semibold text-[#34564D]">Cognitive Science Rule: </span>
                {analysis.motivationalTip}
              </div>
            </div>
          </div>

          {/* Friction Patterns Identified */}
          <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="border-b border-[#E8E1D5] pb-3">
              <h3 className="text-sm font-semibold text-[#122B2A]">
                Identified Friction & Drop-Off Patterns
              </h3>
              <p className="text-xs text-[#122B2A]/60">
                Specific days and time blocks where habit consistency experienced drop-offs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {analysis.patternsIdentified.map((pattern, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E8E1D5] bg-[#F7F5EF] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#122B2A]">
                      {pattern.habitTitle}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                        pattern.severity === 'high'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : pattern.severity === 'medium'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {pattern.severity.toUpperCase()} DROP-OFF
                    </span>
                  </div>

                  <div className="text-xs text-[#34564D] font-medium font-mono">
                    Pattern: {pattern.dayOfWeekPattern}
                  </div>

                  <p className="text-xs text-[#122B2A]/70 leading-relaxed">
                    {pattern.insight}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day Day-by-Day Recovery Schedule */}
          <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="border-b border-[#E8E1D5] pb-3">
              <h3 className="text-sm font-semibold text-[#122B2A]">
                Personalized 7-Day Recovery Schedule
              </h3>
              <p className="text-xs text-[#122B2A]/60">
                Paced daily steps designed to restore study momentum without burnout.
              </p>
            </div>

            <div className="divide-y divide-[#E8E1D5]">
              {analysis.recoverySchedule.map((step, idx) => (
                <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold text-[#34564D] w-20 shrink-0">
                      {step.day}
                    </span>
                    <div>
                      <div className="font-semibold text-[#122B2A]">
                        {step.action}
                      </div>
                      <div className="text-[11px] text-[#122B2A]/60 mt-0.5">
                        {step.rationale}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 font-mono text-[11px]">
                    <span className="text-[#34564D] bg-[#E8E1D5]/50 px-2 py-0.5 rounded border border-[#BBA58D]">
                      {step.timeBlock.replace('_', ' ')}
                    </span>
                    <span className="text-[#122B2A] font-semibold">
                      {step.durationMinutes} min
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* High-Yield Micro-Habits Deck */}
          <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="border-b border-[#E8E1D5] pb-3">
              <h3 className="text-sm font-semibold text-[#122B2A]">
                Recommended Micro-Habits (Low-Friction Anchors)
              </h3>
              <p className="text-xs text-[#122B2A]/60">
                Tiny, friction-free actions you can instantly adopt into your daily routine blocks.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {analysis.microHabits.map((micro, idx) => {
                const isAdopted = adoptedIndices.has(idx);
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E8E1D5] bg-[#F7F5EF] p-4 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-[10px] font-mono text-[#34564D] uppercase tracking-wider">
                          {micro.block.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-[#122B2A]/50 font-mono">
                          {micro.frequency}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-[#122B2A] leading-snug">
                        {micro.title}
                      </h4>
                      <p className="text-xs text-[#122B2A]/70 mt-1 leading-relaxed">
                        {micro.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdopt(micro, idx)}
                      disabled={isAdopted}
                      className={`w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        isAdopted
                          ? 'bg-[#122B2A] text-[#F7F5EF]'
                          : 'bg-white hover:bg-[#122B2A] text-[#122B2A] hover:text-[#F7F5EF] border border-[#E8E1D5] shadow-2xs'
                      }`}
                    >
                      {isAdopted ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Adopted to Routine!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>Adopt Micro-Habit</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
