import React, { useState, useEffect } from 'react';
import { X, Sparkles, Zap, Brain, Check, Calendar } from 'lucide-react';
import { DailyReflection } from '../types';
import { formatDisplayDate } from '../utils/dateUtils';

interface ReflectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string; // YYYY-MM-DD
  existingReflection?: DailyReflection;
  onSave: (data: {
    date: string;
    mood: number;
    energy: number;
    focus: number;
    wins: string;
    bottlenecks: string;
    tomorrowIntent: string;
  }) => Promise<void>;
}

export const ReflectionModal: React.FC<ReflectionModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  existingReflection,
  onSave,
}) => {
  const [mood, setMood] = useState<number>(8);
  const [energy, setEnergy] = useState<number>(7);
  const [focus, setFocus] = useState<number>(8);
  const [wins, setWins] = useState<string>('');
  const [bottlenecks, setBottlenecks] = useState<string>('');
  const [tomorrowIntent, setTomorrowIntent] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existingReflection) {
      setMood(existingReflection.mood || 8);
      setEnergy(existingReflection.energy || 7);
      setFocus(existingReflection.focus || 8);
      setWins(existingReflection.wins || '');
      setBottlenecks(existingReflection.bottlenecks || '');
      setTomorrowIntent(existingReflection.tomorrowIntent || '');
    } else {
      setMood(8);
      setEnergy(7);
      setFocus(8);
      setWins('');
      setBottlenecks('');
      setTomorrowIntent('');
    }
    setSavedSuccess(false);
    setError(null);
  }, [existingReflection, selectedDate, isOpen]);

  if (!isOpen) return null;

  const formattedDate = formatDisplayDate(selectedDate, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const getMoodDescriptor = (val: number) => {
    if (val >= 9) return 'Peak Vitality & Joy';
    if (val >= 7) return 'Positive & Content';
    if (val >= 5) return 'Balanced / Neutral';
    if (val >= 3) return 'Low / Subdued';
    return 'Drained / Stressed';
  };

  const getEnergyDescriptor = (val: number) => {
    if (val >= 9) return 'High Dynamic Energy';
    if (val >= 7) return 'Steady & Sustained';
    if (val >= 5) return 'Moderate Fatigue';
    if (val >= 3) return 'Low Reserves';
    return 'Exhausted';
  };

  const getFocusDescriptor = (val: number) => {
    if (val >= 9) return 'Deep Flow State';
    if (val >= 7) return 'Crisp Intentional Focus';
    if (val >= 5) return 'Occasional Distractions';
    if (val >= 3) return 'Scattered / Fragmented';
    return 'Severe Brain Fog';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave({
        date: selectedDate,
        mood,
        energy,
        focus,
        wins: wins.trim(),
        bottlenecks: bottlenecks.trim(),
        tomorrowIntent: tomorrowIntent.trim(),
      });
      setSavedSuccess(true);
      setTimeout(() => {
        onClose();
      }, 650);
    } catch (err) {
      setError('Failed to record reflection. Please verify your connection.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#122B2A]/50 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-2xl my-4 sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8E1D5] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8E1D5]/60 border border-[#BBA58D] text-[#122B2A]">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#122B2A]">
                Daily Reflection & Review
              </h3>
              <p className="text-xs text-[#34564D] font-mono">
                {formattedDate}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#122B2A]/40 hover:bg-[#E8E1D5]/60 hover:text-[#122B2A] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {error && (
            <div className="rounded-xl bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
              {error}
            </div>
          )}

          {/* Quantitative Scoring Sliders */}
          <div className="rounded-xl border border-[#E8E1D5] bg-[#E8E1D5]/30 p-4 space-y-4">
            <span className="text-[10px] font-semibold text-[#34564D] uppercase tracking-wider font-mono block">
              Daily Quantitative Metrics
            </span>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                <span className="flex items-center gap-1.5 font-medium text-[#122B2A]">
                  <Sparkles className="h-3.5 w-3.5 text-[#BBA58D]" />
                  <span>Subjective Mood</span>
                </span>
                <span className="text-xs text-[#122B2A]/60">
                  <span className="font-semibold text-[#122B2A] font-mono mr-1.5">{mood}/10</span>
                  <span>({getMoodDescriptor(mood)})</span>
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={mood}
                onChange={(e) => setMood(Number(e.target.value))}
                className="w-full accent-[#122B2A] cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                <span className="flex items-center gap-1.5 font-medium text-[#122B2A]">
                  <Zap className="h-3.5 w-3.5 text-[#34564D]" />
                  <span>Physical & Mental Energy</span>
                </span>
                <span className="text-xs text-[#122B2A]/60">
                  <span className="font-semibold text-[#122B2A] font-mono mr-1.5">{energy}/10</span>
                  <span>({getEnergyDescriptor(energy)})</span>
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                className="w-full accent-[#122B2A] cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                <span className="flex items-center gap-1.5 font-medium text-[#122B2A]">
                  <Brain className="h-3.5 w-3.5 text-[#122B2A]" />
                  <span>Deep Work & Focus Quality</span>
                </span>
                <span className="text-xs text-[#122B2A]/60">
                  <span className="font-semibold text-[#122B2A] font-mono mr-1.5">{focus}/10</span>
                  <span>({getFocusDescriptor(focus)})</span>
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={focus}
                onChange={(e) => setFocus(Number(e.target.value))}
                className="w-full accent-[#122B2A] cursor-pointer"
              />
            </div>
          </div>

          {/* Qualitative Guided Prompts */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#122B2A] mb-1">
                1. Wins, Progress & Completed Milestones
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                placeholder="What moved the needle today? Celebrate tangible output..."
                value={wins}
                onChange={(e) => setWins(e.target.value)}
                className="w-full rounded-xl border border-[#E8E1D5] p-3 text-xs text-[#122B2A] placeholder:text-[#122B2A]/40 focus:border-[#122B2A] focus:ring-1 focus:ring-[#122B2A] focus:outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#122B2A] mb-1">
                2. Friction, Distractions & Drag
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                placeholder="What drained energy or broke focus? What can be optimized?"
                value={bottlenecks}
                onChange={(e) => setBottlenecks(e.target.value)}
                className="w-full rounded-xl border border-[#E8E1D5] p-3 text-xs text-[#122B2A] placeholder:text-[#122B2A]/40 focus:border-[#122B2A] focus:ring-1 focus:ring-[#122B2A] focus:outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#122B2A] mb-1">
                3. Tomorrow's Keystone Intention
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                placeholder="What is the single highest-leverage task to initiate first tomorrow?"
                value={tomorrowIntent}
                onChange={(e) => setTomorrowIntent(e.target.value)}
                className="w-full rounded-xl border border-[#E8E1D5] p-3 text-xs text-[#122B2A] placeholder:text-[#122B2A]/40 focus:border-[#122B2A] focus:ring-1 focus:ring-[#122B2A] focus:outline-none bg-white"
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between pt-4 border-t border-[#E8E1D5]">
            <span className="text-xs text-[#122B2A]/50 hidden sm:inline">
              {existingReflection ? 'Updating existing entry' : 'New log entry'}
            </span>

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-[#122B2A]/70 hover:text-[#122B2A] rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || savedSuccess}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer ${
                  savedSuccess
                    ? 'bg-[#122B2A] text-[#F7F5EF]'
                    : 'bg-[#122B2A] text-[#F7F5EF] hover:bg-[#34564D] disabled:opacity-50'
                }`}
              >
                {savedSuccess ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Saved!</span>
                  </>
                ) : saving ? (
                  <span>Saving...</span>
                ) : (
                  <span>Save Reflection</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
