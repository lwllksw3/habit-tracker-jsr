import React, { useState } from 'react';
import {
  Settings,
  Palette,
  Clock,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Check,
  HardDrive,
} from 'lucide-react';
import { Habit, DailyReflection } from '../types';
import { INITIAL_DEFAULT_HABITS } from '../services/habitService';

interface SettingsViewProps {
  habits: Habit[];
  reflections: DailyReflection[];
  onImportHabits: (imported: Habit[]) => void;
  onResetHabits: () => void;
}

const NORDIC_PALETTE_SWATCHES = [
  { name: 'Deep Pine', hex: '#122B2A', role: 'Primary text, dark headers, active buttons' },
  { name: 'Forest Moss', hex: '#34564D', role: 'Secondary brand, subheaders, focus accents' },
  { name: 'Sage Mist', hex: '#ABBBA0', role: 'Active day chips, gentle highlights, success' },
  { name: 'Warm Stone', hex: '#BBA58D', role: 'Streak flames, subtle warm badges' },
  { name: 'Linen', hex: '#E8E1D5', role: 'Borders, dividing rules, card surfaces' },
  { name: 'Snow', hex: '#F7F5EF', role: 'Page canvas background, crisp contrast' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  habits,
  reflections,
  onImportHabits,
  onResetHabits,
}) => {
  const [coachingStyle, setCoachingStyle] = useState<'academic' | 'growth' | 'minimalist'>('growth');
  const [microHabitMaxMin, setMicroHabitMaxMin] = useState<number>(10);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleExportData = () => {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      habits,
      reflections,
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(backupData, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `habitflow-backup-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showNotification('Backup successfully downloaded!');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed.habits)) {
          onImportHabits(parsed.habits);
          showNotification(`Imported ${parsed.habits.length} habits successfully!`);
        } else {
          alert('Invalid backup format: missing habits array.');
        }
      } catch {
        alert('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="border-b border-[#E8E1D5] pb-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-[#122B2A]" />
            <h2 className="text-lg font-semibold tracking-tight text-[#122B2A]">
              Workspace Settings & Preferences
            </h2>
          </div>
          <p className="text-xs text-[#122B2A]/70 mt-1">
            Configure schedule cadences, theme specifications, coaching logic, and data backups.
          </p>
        </div>

        {successMessage && (
          <div className="flex items-center gap-1.5 text-xs text-[#34564D] bg-[#E8E1D5]/60 border border-[#ABBBA0] px-3 py-1.5 rounded-xl font-medium animate-in fade-in">
            <Check className="h-4 w-4 text-[#34564D]" />
            <span>{successMessage}</span>
          </div>
        )}
      </div>

      {/* Grid: 2 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Time-Block Cadence */}
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E8E1D5] pb-3">
            <Clock className="h-4 w-4 text-[#34564D]" />
            <h3 className="text-sm font-semibold text-[#122B2A]">
              Circadian Time-Block Schedule
            </h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F5EF] border border-[#E8E1D5]">
              <div>
                <span className="font-semibold text-[#122B2A] block">Morning Kickoff</span>
                <span className="text-[11px] text-[#122B2A]/60">Circadian light, hydration & top 3 priorities</span>
              </div>
              <span className="font-mono font-medium text-[#34564D]">06:00 – 10:00</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F5EF] border border-[#E8E1D5]">
              <div>
                <span className="font-semibold text-[#122B2A] block">Deep Work Execution</span>
                <span className="text-[11px] text-[#122B2A]/60">Highest-leverage output, zero interruption</span>
              </div>
              <span className="font-mono font-medium text-[#34564D]">10:00 – 17:00</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F5EF] border border-[#E8E1D5]">
              <div>
                <span className="font-semibold text-[#122B2A] block">Evening Wind-Down</span>
                <span className="text-[11px] text-[#122B2A]/60">Workstation reset, reflections & sleep prep</span>
              </div>
              <span className="font-mono font-medium text-[#34564D]">17:00 – 22:00</span>
            </div>
          </div>
        </div>

        {/* AI Student Study Coach Preferences */}
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E8E1D5] pb-3">
            <Sparkles className="h-4 w-4 text-[#34564D]" />
            <h3 className="text-sm font-semibold text-[#122B2A]">
              AI Study & Habit Coach Configuration
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#122B2A] mb-1.5">
                Coaching Diagnostic Tone
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F7F5EF] border border-[#E8E1D5] rounded-xl text-xs">
                <button
                  type="button"
                  onClick={() => setCoachingStyle('growth')}
                  className={`py-1.5 rounded-lg text-center font-medium transition-colors cursor-pointer ${
                    coachingStyle === 'growth'
                      ? 'bg-[#122B2A] text-[#F7F5EF] shadow-2xs'
                      : 'text-[#122B2A]/70 hover:text-[#122B2A]'
                  }`}
                >
                  Growth
                </button>
                <button
                  type="button"
                  onClick={() => setCoachingStyle('academic')}
                  className={`py-1.5 rounded-lg text-center font-medium transition-colors cursor-pointer ${
                    coachingStyle === 'academic'
                      ? 'bg-[#122B2A] text-[#F7F5EF] shadow-2xs'
                      : 'text-[#122B2A]/70 hover:text-[#122B2A]'
                  }`}
                >
                  Rigorous
                </button>
                <button
                  type="button"
                  onClick={() => setCoachingStyle('minimalist')}
                  className={`py-1.5 rounded-lg text-center font-medium transition-colors cursor-pointer ${
                    coachingStyle === 'minimalist'
                      ? 'bg-[#122B2A] text-[#F7F5EF] shadow-2xs'
                      : 'text-[#122B2A]/70 hover:text-[#122B2A]'
                  }`}
                >
                  Minimal
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#122B2A] mb-1.5">
                Micro-Habit Target Duration: <span className="font-mono text-[#34564D]">{microHabitMaxMin} minutes</span>
              </label>
              <input
                type="range"
                min={2}
                max={25}
                step={1}
                value={microHabitMaxMin}
                onChange={(e) => setMicroHabitMaxMin(Number(e.target.value))}
                className="w-full accent-[#122B2A] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-[#122B2A]/50 mt-1">
                <span>2m (Atomic)</span>
                <span>10m (Standard)</span>
                <span>25m (Pomodoro)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Nordic Forest Palette Tokens */}
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 shadow-2xs space-y-4 md:col-span-2">
          <div className="flex items-center gap-2 border-b border-[#E8E1D5] pb-3">
            <Palette className="h-4 w-4 text-[#34564D]" />
            <h3 className="text-sm font-semibold text-[#122B2A]">
              Active Nordic Forest Color Palette Tokens
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {NORDIC_PALETTE_SWATCHES.map((swatch) => (
              <div
                key={swatch.hex}
                className="rounded-xl border border-[#E8E1D5] p-3 space-y-2 bg-[#F7F5EF]"
              >
                <div
                  className="h-10 w-full rounded-lg shadow-2xs border border-black/10 flex items-center justify-center"
                  style={{ backgroundColor: swatch.hex }}
                >
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      swatch.hex === '#122B2A' || swatch.hex === '#34564D'
                        ? 'text-white'
                        : 'text-[#122B2A]'
                    }`}
                  >
                    {swatch.hex}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#122B2A]">{swatch.name}</div>
                  <div className="text-[10px] text-[#122B2A]/60 leading-tight mt-0.5">
                    {swatch.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Data Management, Backup & Local Cache */}
        <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 shadow-2xs space-y-4 md:col-span-2">
          <div className="flex items-center gap-2 border-b border-[#E8E1D5] pb-3">
            <HardDrive className="h-4 w-4 text-[#34564D]" />
            <h3 className="text-sm font-semibold text-[#122B2A]">
              Data Management, Backups & Local Cache
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border border-[#E8E1D5] bg-[#F7F5EF] space-y-1">
              <span className="text-xs text-[#122B2A]/60 block">Configured Habits</span>
              <span className="text-xl font-bold font-mono text-[#122B2A]">
                {habits.filter((h) => !h.archived).length} active
              </span>
              <span className="text-[11px] text-[#34564D] block font-mono">
                {habits.filter((h) => h.archived).length} archived
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E8E1D5] bg-[#F7F5EF] space-y-1">
              <span className="text-xs text-[#122B2A]/60 block">Reflections Logged</span>
              <span className="text-xl font-bold font-mono text-[#122B2A]">
                {reflections.length} entries
              </span>
              <span className="text-[11px] text-[#34564D] block font-mono">
                With mood & focus scores
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E8E1D5] bg-[#F7F5EF] space-y-1">
              <span className="text-xs text-[#122B2A]/60 block">Persistence State</span>
              <span className="text-xl font-bold font-mono text-[#122B2A] flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#34564D]" />
                Secure
              </span>
              <span className="text-[11px] text-[#34564D] block">
                Local storage + cloud Firestore
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleExportData}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#122B2A] bg-[#E8E1D5]/60 hover:bg-[#E8E1D5] border border-[#BBA58D] rounded-xl transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#34564D]" />
              Export Backup (JSON)
            </button>

            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#122B2A] bg-[#E8E1D5]/60 hover:bg-[#E8E1D5] border border-[#BBA58D] rounded-xl transition-colors cursor-pointer">
              <Upload className="h-4 w-4 text-[#34564D]" />
              Import Backup (JSON)
              <input
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all habits to the initial recommended 9 habits?')) {
                  onResetHabits();
                  showNotification('Habits reset to defaults.');
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-red-700 hover:bg-red-50 border border-red-200 rounded-xl transition-colors cursor-pointer ml-auto"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Default Habits
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
