import React, { useState } from 'react';
import {
  Code2,
  Shield,
  Megaphone,
  Palette,
  ShoppingBag,
  BarChart3,
  ArrowRight,
  ArrowLeft,
  Clock,
  MapPin,
} from 'lucide-react';
import type { Language, TrackId, TrainingTrack } from '../types/portal';
import type { Translations } from '../data/translations';

interface TracksSectionProps {
  lang: Language;
  t: Translations;
  tracks: TrainingTrack[];
  onOpenTrackResources: (trackId: TrackId) => void;
}

const TRACK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'web-dev': Code2,
  cybersecurity: Shield,
  'digital-marketing': Megaphone,
  'graphic-design': Palette,
  ecommerce: ShoppingBag,
  'data-analytics': BarChart3,
};

export const TracksSection: React.FC<TracksSectionProps> = ({
  lang,
  t,
  tracks,
  onOpenTrackResources,
}) => {
  const [viewMode, setViewMode] = useState<'compact' | 'detailed'>('compact');
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="section-tracks"
      aria-labelledby="tracks-heading"
      className="border-b border-[#1B2775]/10 bg-white py-12 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2
              id="tracks-heading"
              className="text-2xl font-bold tracking-tight text-[#1B2775] sm:text-3xl"
            >
              {t.tracksSectionTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#374151] sm:text-base">
              {t.tracksSectionSubtitle}
            </p>
          </div>

          {/* Normal (Compact) vs Detailed View Toggle */}
          <div
            role="group"
            aria-label={t.tracksSectionTitle}
            className="inline-flex items-center self-start rounded-lg border border-[#1B2775]/15 bg-[#F3F0FA] p-1 sm:self-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              aria-pressed={viewMode === 'compact'}
              className={`rounded-md px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                viewMode === 'compact'
                  ? 'bg-[#1B2775] text-white'
                  : 'text-[#1B2775] hover:bg-white/70'
              }`}
            >
              {t.tracksViewCompact}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('detailed')}
              aria-pressed={viewMode === 'detailed'}
              className={`rounded-md px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                viewMode === 'detailed'
                  ? 'bg-[#1B2775] text-white'
                  : 'text-[#1B2775] hover:bg-white/70'
              }`}
            >
              {t.tracksViewDetailed}
            </button>
          </div>
        </div>

        {/* COMPACT / NORMAL VIEW: Clean Small Boxes */}
        {viewMode === 'compact' ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tracks.map((track) => {
              const IconComponent = TRACK_ICONS[track.id] || Code2;
              return (
                <article
                  key={track.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#1B2775]/15 bg-[#F3F0FA]/55 p-4 transition-colors hover:border-[#1B2775]/40 hover:bg-[#F3F0FA]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1B2775] text-[#F2BE22]">
                      <IconComponent className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono-tabular text-[11px] font-semibold text-[#1B2775]">
                        {track.code} · {track.modulesCount} {t.tracksModulesUnit}
                      </div>
                      <h3 className="truncate text-sm font-bold text-[#111827]">
                        {track.title[lang]}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTrackResources(track.id)}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[#1B2775]/20 bg-white px-3 py-1.5 text-xs font-bold text-[#1B2775] whitespace-nowrap transition-colors hover:bg-[#1B2775] hover:text-white"
                  >
                    <span>{t.tracksOpenResources}</span>
                    <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          /* DETAILED VIEW: Expanded Full Cards */
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tracks.map((track) => {
              const IconComponent = TRACK_ICONS[track.id] || Code2;
              return (
                <article
                  key={track.id}
                  className="flex flex-col justify-between rounded-xl border border-[#1B2775]/15 bg-[#F3F0FA]/55 p-6 transition-colors hover:border-[#1B2775]/40 hover:bg-[#F3F0FA]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1B2775] text-[#F2BE22]">
                        <IconComponent className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono-tabular text-xs font-semibold text-[#1B2775]">
                        {track.code} · {track.modulesCount} {t.tracksModulesUnit} ·{' '}
                        {track.hoursCount} {t.tracksHoursUnit}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold leading-snug text-[#111827]">
                      {track.title[lang]}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                      {track.summary[lang]}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-[#1B2775]/10 pt-3 text-xs text-[#374151]">
                      {track.outcomes.map((outcome, idx) => (
                        <li key={idx}>• {outcome[lang]}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 border-t border-[#1B2775]/10 pt-4">
                    <div className="flex flex-col gap-1 text-xs text-[#4B5563]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#1B2775]" aria-hidden="true" />
                        {track.schedule[lang]}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#1B2775]" aria-hidden="true" />
                        {track.room[lang]} · {track.format[lang]}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenTrackResources(track.id)}
                      className="mt-4 inline-flex min-h-[40px] w-full items-center justify-between rounded-lg border border-[#1B2775]/20 bg-white px-4 py-2 text-xs font-bold text-[#1B2775] transition-colors hover:bg-[#1B2775] hover:text-white"
                    >
                      <span>{t.tracksOpenResources}</span>
                      <ArrowIcon className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
