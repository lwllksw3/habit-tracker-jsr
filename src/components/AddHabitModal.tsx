import React, { useState, useEffect } from 'react';
import { X, Sun, Target, Moon, Check, Hash, ListChecks } from 'lucide-react';
import { HabitBlock, HabitFrequency, TrackingType, HabitCategory } from '../types';
import { formatDisplayDate } from '../utils/dateUtils';

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultBlock?: HabitBlock;
  selectedDate: string;
  onSave: (habitData: {
    title: string;
    description?: string;
    block: HabitBlock;
    frequency: HabitFrequency;
    archived: boolean;
    startDate: string;
    trackingType?: TrackingType;
    targetValue?: number;
    unit?: string;
    isSingleDay?: boolean;
    singleDate?: string;
    repeatDays?: number[];
    category?: HabitCategory;
    colorSwatch?: string;
  }) => Promise<void>;
}

const NORDIC_SWATCHES = [
  { hex: '#122B2A', name: 'Deep Pine' },
  { hex: '#ABBBA0', name: 'Sage Mist' },
  { hex: '#BBA58D', name: 'Warm Stone' },
  { hex: '#1C3934', name: 'Deep Emerald' },
  { hex: '#4A6B62', name: 'Nordic Slate' },
  { hex: '#A26752', name: 'Terracotta' },
];

const CATEGORIES: { id: HabitCategory; label: string }[] = [
  { id: 'fitness', label: 'Fitness' },
  { id: 'work_study', label: 'Work & Study' },
  { id: 'mindfulness', label: 'Mindfulness' },
  { id: 'health', label: 'Health' },
  { id: 'learning', label: 'Learning' },
  { id: 'personal', label: 'Personal' },
];

// Weekday letters matching screenshot: M, T, W, T, F, S, S
const DAY_BUTTONS = [
  { label: 'M', dayIndex: 1, name: 'Monday' },
  { label: 'T', dayIndex: 2, name: 'Tuesday' },
  { label: 'W', dayIndex: 3, name: 'Wednesday' },
  { label: 'T', dayIndex: 4, name: 'Thursday' },
  { label: 'F', dayIndex: 5, name: 'Friday' },
  { label: 'S', dayIndex: 6, name: 'Saturday' },
  { label: 'S', dayIndex: 0, name: 'Sunday' },
];

export const AddHabitModal: React.FC<AddHabitModalProps> = ({
  isOpen,
  onClose,
  defaultBlock = 'morning',
  selectedDate,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [block, setBlock] = useState<HabitBlock>(defaultBlock);
  const [trackingType, setTrackingType] = useState<TrackingType>('checklist');
  const [targetValue, setTargetValue] = useState<number>(5);
  const [unit, setUnit] = useState<string>('pages');
  const [isSingleDay, setIsSingleDay] = useState(false);
  const [repeatDays, setRepeatDays] = useState<number[]>([1, 2, 3, 4, 5, 6, 0]);
  const [category, setCategory] = useState<HabitCategory>('work_study');
  const [colorSwatch, setColorSwatch] = useState<string>('#122B2A');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setBlock(defaultBlock);
      setError(null);
      setIsSingleDay(false);
      setRepeatDays([1, 2, 3, 4, 5, 6, 0]);
    }
  }, [isOpen, defaultBlock, selectedDate]);

  if (!isOpen) return null;

  const toggleDay = (dayIdx: number) => {
    if (repeatDays.includes(dayIdx)) {
      if (repeatDays.length === 1) return; // Keep at least one
      setRepeatDays(repeatDays.filter((d) => d !== dayIdx));
    } else {
      setRepeatDays([...repeatDays, dayIdx]);
    }
  };

  const handlePresetDays = (preset: 'weekdays' | 'weekends' | 'everyday') => {
    if (preset === 'weekdays') {
      setRepeatDays([1, 2, 3, 4, 5]);
    } else if (preset === 'weekends') {
      setRepeatDays([6, 0]);
    } else {
      setRepeatDays([1, 2, 3, 4, 5, 6, 0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a habit title.');
      return;
    }
    setError(null);
    setSaving(true);

    // Derive legacy frequency from repeatDays for backwards compatibility
    const hasWeekdays = [1, 2, 3, 4, 5].every((d) => repeatDays.includes(d));
    const hasWeekends = [6, 0].every((d) => repeatDays.includes(d));
    let frequency: HabitFrequency = 'daily';
    if (hasWeekdays && !hasWeekends) frequency = 'weekdays';
    else if (!hasWeekdays && hasWeekends) frequency = 'weekends';

    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || undefined,
        block,
        frequency,
        archived: false,
        startDate: selectedDate,
        trackingType,
        targetValue: trackingType === 'numeric' ? Math.max(1, Number(targetValue) || 1) : undefined,
        unit: trackingType === 'numeric' ? unit.trim() || 'units' : undefined,
        isSingleDay,
        singleDate: isSingleDay ? selectedDate : undefined,
        repeatDays: isSingleDay ? undefined : repeatDays,
        category,
        colorSwatch,
      });
      setTitle('');
      setDescription('');
      onClose();
    } catch {
      setError('Could not save habit. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#122B2A]/60 p-4 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl border border-[#34564D]/50 bg-[#152B28] text-[#F7F5EF] p-5 sm:p-6 shadow-2xl my-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#34564D]/40 pb-3">
          <div>
            <h3 className="text-base font-semibold text-[#F7F5EF]">Add New Habit</h3>
            <p className="text-xs text-[#ABBBA0]">
              Active from {formatDisplayDate(selectedDate)} forward (won't alter previous days).
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#ABBBA0] hover:bg-[#34564D]/40 hover:text-[#F7F5EF] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl bg-red-950/40 p-2.5 text-xs text-red-200 border border-red-800">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-[#ABBBA0] mb-1">
              Habit Title <span className="text-[#A26752]">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={120}
              placeholder="e.g. 90-min Deep Work Execution"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[#34564D] bg-[#1E3A36] px-3.5 py-2 text-sm text-[#F7F5EF] placeholder:text-[#ABBBA0]/40 focus:border-[#ABBBA0] focus:ring-1 focus:ring-[#ABBBA0] focus:outline-none"
              autoFocus
            />
          </div>

          {/* Tracking Type (Screenshot Feature 1) */}
          <div>
            <label className="block text-xs font-medium text-[#ABBBA0] mb-1.5">
              Tracking Type
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#34564D] p-1 bg-[#102220]">
              <button
                type="button"
                onClick={() => setTrackingType('checklist')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  trackingType === 'checklist'
                    ? 'bg-[#34564D] text-[#F7F5EF] shadow-xs'
                    : 'text-[#ABBBA0] hover:text-[#F7F5EF]'
                }`}
              >
                {trackingType === 'checklist' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <ListChecks className="h-3.5 w-3.5" />
                )}
                <span>Checklist</span>
              </button>

              <button
                type="button"
                onClick={() => setTrackingType('numeric')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  trackingType === 'numeric'
                    ? 'bg-[#34564D] text-[#F7F5EF] shadow-xs'
                    : 'text-[#ABBBA0] hover:text-[#F7F5EF]'
                }`}
              >
                <Hash className="h-3.5 w-3.5" />
                <span>Numeric Target</span>
              </button>
            </div>

            {/* Target Value and Unit inputs when Numeric Target is selected */}
            {trackingType === 'numeric' && (
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 p-3 rounded-xl border border-[#34564D]/60 bg-[#102220]/60">
                <div>
                  <label className="block text-[11px] font-medium text-[#ABBBA0] mb-1">
                    Target Goal
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={targetValue}
                    onChange={(e) => setTargetValue(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-[#34564D] bg-[#1E3A36] px-2.5 py-1.5 text-xs text-[#F7F5EF] focus:border-[#ABBBA0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#ABBBA0] mb-1">
                    Measurement Unit
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    placeholder="e.g. pages, km, mins"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full rounded-lg border border-[#34564D] bg-[#1E3A36] px-2.5 py-1.5 text-xs text-[#F7F5EF] focus:border-[#ABBBA0] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Single Day Only toggle (Screenshot Feature 2) */}
          <div className="flex items-center justify-between rounded-xl border border-[#34564D]/70 bg-[#1A3330] p-3">
            <div>
              <div className="text-xs font-medium text-[#F7F5EF]">
                Single Day Only ({selectedDate})
              </div>
              <div className="text-[11px] text-[#ABBBA0]/70 font-mono mt-0.5">
                Only show this task on this specific date
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isSingleDay}
              onClick={() => setIsSingleDay(!isSingleDay)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isSingleDay ? 'bg-[#ABBBA0]' : 'bg-[#102220]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow-lg ring-0 transition duration-200 ease-in-out ${
                  isSingleDay ? 'translate-x-5 bg-[#122B2A]' : 'translate-x-0 bg-[#ABBBA0]/50'
                }`}
              />
            </button>
          </div>

          {/* Repeat on Days with M T W T F S S (Screenshot Feature 3) */}
          {!isSingleDay && (
            <div>
              <label className="block text-xs font-medium text-[#ABBBA0] mb-1.5">
                Repeat on Days
              </label>
              <div className="grid grid-cols-7 gap-1.5">
                {DAY_BUTTONS.map((day) => {
                  const isSelected = repeatDays.includes(day.dayIndex);
                  return (
                    <button
                      key={day.name}
                      type="button"
                      title={day.name}
                      onClick={() => toggleDay(day.dayIndex)}
                      className={`h-9 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#ABBBA0] text-[#122B2A] shadow-xs'
                          : 'border border-[#34564D] bg-[#1E3A36]/60 text-[#ABBBA0] hover:border-[#ABBBA0]/50'
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>

              {/* Quick Presets: Weekdays, Weekends, Everyday */}
              <div className="mt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePresetDays('weekdays')}
                  className="rounded-md border border-[#34564D] bg-[#1A3330] px-2 py-0.5 text-[10px] text-[#ABBBA0] hover:text-[#F7F5EF] hover:border-[#ABBBA0]/60 cursor-pointer"
                >
                  Weekdays
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetDays('weekends')}
                  className="rounded-md border border-[#34564D] bg-[#1A3330] px-2 py-0.5 text-[10px] text-[#ABBBA0] hover:text-[#F7F5EF] hover:border-[#ABBBA0]/60 cursor-pointer"
                >
                  Weekends
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetDays('everyday')}
                  className="rounded-md border border-[#34564D] bg-[#1A3330] px-2 py-0.5 text-[10px] text-[#ABBBA0] hover:text-[#F7F5EF] hover:border-[#ABBBA0]/60 cursor-pointer"
                >
                  Everyday
                </button>
              </div>
            </div>
          )}

          {/* Category Chips (Screenshot Feature 4) */}
          <div>
            <label className="block text-xs font-medium text-[#ABBBA0] mb-1.5">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'border border-[#ABBBA0] bg-[#34564D] text-[#F7F5EF] shadow-xs'
                        : 'border border-[#34564D] bg-[#1E3A36]/50 text-[#ABBBA0] hover:border-[#ABBBA0]/50 hover:text-[#F7F5EF]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nordic Swatch Selector (Screenshot Feature 5) */}
          <div>
            <label className="block text-xs font-medium text-[#ABBBA0] mb-1.5">
              Nordic Swatch
            </label>
            <div className="flex items-center gap-2.5">
              {NORDIC_SWATCHES.map((swatch) => {
                const isSelected = colorSwatch === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.name}
                    onClick={() => setColorSwatch(swatch.hex)}
                    style={{ backgroundColor: swatch.hex }}
                    className={`relative h-9 w-9 rounded-xl flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-[#152B28]'
                        : 'border border-white/20'
                    }`}
                  >
                    {isSelected && (
                      <Check
                        className={`h-4 w-4 ${
                          swatch.hex === '#ABBBA0' || swatch.hex === '#BBA58D'
                            ? 'text-[#122B2A]'
                            : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Block Selector */}
          <div>
            <label className="block text-xs font-medium text-[#ABBBA0] mb-1.5">
              Time Block
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setBlock('morning')}
                className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-xs font-medium transition-colors cursor-pointer ${
                  block === 'morning'
                    ? 'border-[#ABBBA0] bg-[#34564D] text-[#F7F5EF]'
                    : 'border-[#34564D] bg-[#1E3A36]/50 text-[#ABBBA0] hover:border-[#ABBBA0]/50'
                }`}
              >
                <Sun className="h-4 w-4 text-[#BBA58D]" />
                <span>Morning</span>
              </button>

              <button
                type="button"
                onClick={() => setBlock('deep_work')}
                className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-xs font-medium transition-colors cursor-pointer ${
                  block === 'deep_work'
                    ? 'border-[#ABBBA0] bg-[#34564D] text-[#F7F5EF]'
                    : 'border-[#34564D] bg-[#1E3A36]/50 text-[#ABBBA0] hover:border-[#ABBBA0]/50'
                }`}
              >
                <Target className="h-4 w-4 text-[#ABBBA0]" />
                <span>Deep Work</span>
              </button>

              <button
                type="button"
                onClick={() => setBlock('evening')}
                className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-xs font-medium transition-colors cursor-pointer ${
                  block === 'evening'
                    ? 'border-[#ABBBA0] bg-[#34564D] text-[#F7F5EF]'
                    : 'border-[#34564D] bg-[#1E3A36]/50 text-[#ABBBA0] hover:border-[#ABBBA0]/50'
                }`}
              >
                <Moon className="h-4 w-4 text-[#BBA58D]" />
                <span>Evening</span>
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#34564D]/50">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-[#ABBBA0] hover:text-[#F7F5EF] rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-[#122B2A] bg-[#ABBBA0] hover:bg-white rounded-xl shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
