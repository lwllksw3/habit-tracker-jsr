import React, { useState } from 'react';
import { Calendar, Sparkles, Zap, Brain, Edit3, Plus, Search, BookOpen } from 'lucide-react';
import { DailyReflection } from '../types';
import { formatDisplayDate, getTodayString } from '../utils/dateUtils';

interface ReflectionViewProps {
  reflections: DailyReflection[];
  selectedDate: string;
  onOpenReflectionModal: (date?: string) => void;
  onSelectDate: (date: string) => void;
}

export const ReflectionView: React.FC<ReflectionViewProps> = ({
  reflections,
  selectedDate,
  onOpenReflectionModal,
  onSelectDate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const currentReflection = reflections.find((r) => r.date === selectedDate);
  const todayStr = getTodayString();

  const filteredPastReflections = reflections
    .filter((r) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        r.date.includes(q) ||
        r.wins.toLowerCase().includes(q) ||
        r.bottlenecks.toLowerCase().includes(q) ||
        r.tomorrowIntent.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const formatFullDate = (dStr: string) =>
    formatDisplayDate(dStr, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E1D5] pb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#122B2A]">
            Daily Reflection Journal
          </h2>
          <p className="text-xs text-[#122B2A]/70">
            Qualitative self-audits and cognitive performance ratings for intentional growth.
          </p>
        </div>

        <button
          onClick={() => onOpenReflectionModal(selectedDate)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#F7F5EF] bg-[#122B2A] rounded-xl hover:bg-[#34564D] transition-colors shadow-xs self-start sm:self-auto cursor-pointer"
        >
          {currentReflection ? <Edit3 className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          <span>{currentReflection ? 'Edit Active Log' : 'Log Reflection'}</span>
        </button>
      </div>

      {/* Active Selected Day Spotlight */}
      <div className="rounded-2xl border border-[#E8E1D5] bg-white p-5 sm:p-6 shadow-2xs">
        <div className="flex items-center justify-between border-b border-[#E8E1D5] pb-3 mb-4 gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#34564D]" />
            <h3 className="text-sm font-semibold text-[#122B2A]">
              {formatFullDate(selectedDate)}
            </h3>
          </div>

          <button
            onClick={() => onOpenReflectionModal(selectedDate)}
            className="text-xs font-semibold text-[#122B2A] hover:underline cursor-pointer"
          >
            {currentReflection ? 'Edit Entry' : 'Log Entry'}
          </button>
        </div>

        {currentReflection ? (
          <div className="space-y-5">
            {/* Metric Ratings Bar */}
            <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#E8E1D5]/35 p-3.5 border border-[#E8E1D5]">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs text-[#122B2A]/70">
                  <Sparkles className="h-3.5 w-3.5 text-[#BBA58D] shrink-0" />
                  <span className="truncate">Mood</span>
                </div>
                <div className="text-base font-semibold font-mono text-[#122B2A] tabular-nums">
                  {currentReflection.mood}
                  <span className="text-xs text-[#122B2A]/40 font-normal ml-0.5">/10</span>
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs text-[#122B2A]/70">
                  <Zap className="h-3.5 w-3.5 text-[#34564D] shrink-0" />
                  <span className="truncate">Energy</span>
                </div>
                <div className="text-base font-semibold font-mono text-[#122B2A] tabular-nums">
                  {currentReflection.energy}
                  <span className="text-xs text-[#122B2A]/40 font-normal ml-0.5">/10</span>
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs text-[#122B2A]/70">
                  <Brain className="h-3.5 w-3.5 text-[#122B2A] shrink-0" />
                  <span className="truncate">Focus</span>
                </div>
                <div className="text-base font-semibold font-mono text-[#122B2A] tabular-nums">
                  {currentReflection.focus}
                  <span className="text-xs text-[#122B2A]/40 font-normal ml-0.5">/10</span>
                </div>
              </div>
            </div>

            {/* Prompt Responses */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="rounded-xl border border-[#E8E1D5] p-4 space-y-1.5 bg-[#E8E1D5]/20">
                <h4 className="text-xs font-semibold text-[#122B2A]">
                  Wins & Milestones
                </h4>
                <p className="text-xs text-[#122B2A]/80 leading-relaxed whitespace-pre-wrap">
                  {currentReflection.wins || 'No entry logged.'}
                </p>
              </div>

              <div className="rounded-xl border border-[#E8E1D5] p-4 space-y-1.5 bg-[#E8E1D5]/20">
                <h4 className="text-xs font-semibold text-[#34564D]">
                  Friction & Bottlenecks
                </h4>
                <p className="text-xs text-[#122B2A]/80 leading-relaxed whitespace-pre-wrap">
                  {currentReflection.bottlenecks || 'No entry logged.'}
                </p>
              </div>

              <div className="rounded-xl border border-[#E8E1D5] p-4 space-y-1.5 bg-[#E8E1D5]/20">
                <h4 className="text-xs font-semibold text-[#BBA58D]">
                  Tomorrow's Intention
                </h4>
                <p className="text-xs text-[#122B2A]/80 leading-relaxed whitespace-pre-wrap">
                  {currentReflection.tomorrowIntent || 'No entry logged.'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center">
            <BookOpen className="h-8 w-8 text-[#34564D] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#122B2A]">
              No reflection recorded for this date yet.
            </p>
            <p className="text-xs text-[#122B2A]/60 mt-1 max-w-sm mx-auto">
              Close out the day by evaluating cognitive energy, celebrating key progress, and removing friction.
            </p>
            <button
              onClick={() => onOpenReflectionModal(selectedDate)}
              className="mt-4 px-4 py-2 text-xs font-semibold text-[#F7F5EF] bg-[#122B2A] rounded-xl hover:bg-[#34564D] transition-colors shadow-xs cursor-pointer"
            >
              Log Reflection for {formatDisplayDate(selectedDate)}
            </button>
          </div>
        )}
      </div>

      {/* Historical Reflections Timeline */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="text-sm font-semibold text-[#122B2A]">
            Reflection Archive ({filteredPastReflections.length})
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#34564D]" />
            <input
              type="text"
              placeholder="Search wins, lessons, dates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-[#E8E1D5] bg-white pl-8 pr-3 py-1.5 text-xs text-[#122B2A] placeholder:text-[#122B2A]/40 focus:border-[#122B2A] focus:outline-none shadow-2xs"
            />
          </div>
        </div>

        {filteredPastReflections.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E8E1D5] p-8 text-center text-xs text-[#122B2A]/50">
            No past logs match your search.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPastReflections.map((r) => {
              const isSelected = r.date === selectedDate;
              return (
                <div
                  key={r.id}
                  onClick={() => onSelectDate(r.date)}
                  className={`cursor-pointer rounded-2xl border p-4.5 transition-all duration-150 ${
                    isSelected
                      ? 'border-[#122B2A] bg-white ring-1 ring-[#122B2A] shadow-xs'
                      : 'border-[#E8E1D5] bg-white hover:border-[#BBA58D] shadow-2xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E8E1D5] pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#122B2A]">
                        {formatFullDate(r.date)}
                      </span>
                      {r.date === todayStr && (
                        <span className="text-[11px] font-mono text-[#122B2A]">
                          · Today
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#122B2A]/60 font-mono">
                      <span>Mood: {r.mood}/10</span>
                      <span aria-hidden="true" className="text-[#E8E1D5]">·</span>
                      <span>Energy: {r.energy}/10</span>
                      <span aria-hidden="true" className="text-[#E8E1D5]">·</span>
                      <span>Focus: {r.focus}/10</span>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="font-semibold text-[#122B2A] block mb-0.5">Wins</span>
                      <p className="text-[#122B2A]/70 line-clamp-2">{r.wins || '—'}</p>
                    </div>

                    <div>
                      <span className="font-semibold text-[#34564D] block mb-0.5">Friction</span>
                      <p className="text-[#122B2A]/70 line-clamp-2">{r.bottlenecks || '—'}</p>
                    </div>

                    <div>
                      <span className="font-semibold text-[#BBA58D] block mb-0.5">Next Intent</span>
                      <p className="text-[#122B2A]/70 line-clamp-2">{r.tomorrowIntent || '—'}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
