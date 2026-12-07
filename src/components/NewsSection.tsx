import React, { useEffect, useState } from 'react';
import {
  Search,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  Star,
  X,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import type { Language, NewsCategory, NewsItem, NewsStatus } from '../types/portal';
import type { Translations } from '../data/translations';
import { PORTAL_PUBLIC_CONFIG, sanitizeControlledText } from '../security/owaspGuards';
import { resolveAssetUrl } from '../utils/assetUrl';

interface NewsSectionProps {
  lang: Language;
  t: Translations;
  items: NewsItem[];
  selectedNewsId: string | null;
  onSelectNews: (item: NewsItem | null) => void;
}

export const NewsSection: React.FC<NewsSectionProps> = ({
  lang,
  t,
  items,
  selectedNewsId,
  onSelectNews,
}) => {
  const [category, setCategory] = useState<NewsCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedItem = items.find((item) => item.id === selectedNewsId) ?? null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedItem) {
        onSelectNews(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItem, onSelectNews]);

  const handleSearchChange = (raw: string) => {
    const { value } = sanitizeControlledText(
      raw,
      PORTAL_PUBLIC_CONFIG.maxSearchLength
    );
    setSearchQuery(value);
  };

  const filteredItems = items.filter((item) => {
    const matchesCat = category === 'all' || item.category === category;
    if (!matchesCat) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      item.title[lang],
      item.summary[lang],
      item.roomOrLocation[lang],
      item.instructor,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const categories: Array<{ id: NewsCategory; label: string }> = [
    { id: 'all', label: t.newsCategories.all },
    { id: 'workshops', label: t.newsCategories.workshops },
    { id: 'exams', label: t.newsCategories.exams },
    { id: 'campus', label: t.newsCategories.campus },
  ];

  const renderStatusLabel = (status: NewsStatus) => {
    if (status === 'new') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9A6B00]">
          <Star className="h-3.5 w-3.5 fill-[#F2BE22] text-[#9A6B00]" aria-hidden="true" />
          <span>{t.newsStatuses.new}</span>
        </span>
      );
    }
    if (status === 'upcoming') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B2775]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.newsStatuses.upcoming}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5132]">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t.newsStatuses.ongoing}</span>
      </span>
    );
  };

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="section-news"
      aria-labelledby="news-heading"
      className="border-b border-[#1B2775]/10 bg-[#F8F9FC] py-12 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Controlled Search */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2
              id="news-heading"
              className="text-2xl font-bold tracking-tight text-[#1B2775] sm:text-3xl"
            >
              {t.newsSectionTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#374151] sm:text-base">
              {t.newsSectionSubtitle}
            </p>
          </div>

          <div className="w-full lg:w-80">
            <label htmlFor="news-search-input" className="sr-only">
              {t.newsSearchLabel}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
                aria-hidden="true"
              />
              <input
                id="news-search-input"
                type="search"
                value={searchQuery}
                maxLength={PORTAL_PUBLIC_CONFIG.maxSearchLength}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={t.newsSearchPlaceholder}
                className="min-h-[44px] w-full rounded-lg border border-[#1B2775]/20 bg-white ps-10 pe-4 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#1B2775]"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label={t.newsSectionTitle}
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          {categories.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:text-sm ${
                  active
                    ? 'bg-[#1B2775] text-white'
                    : 'border border-[#1B2775]/15 bg-white text-[#374151] hover:bg-[#F3F0FA] hover:text-[#1B2775]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* News Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#1B2775]/15 bg-white p-8 text-center text-sm text-[#4B5563]">
            {t.newsEmpty}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredItems.map((item) => {
              const thumbMap: Record<string, string> = {
                'news-owasp-workshop':
                  '/assets/aistudio/Screenshot_2026-12-07_at_10-56-53__6__Instagram_f77e0b2e.png',
                'news-midterm-exams':
                  '/assets/aistudio/Screenshot_2026-12-07_at_10-56-28__6__Instagram_bf109f3b.png',
                'news-session-charter':
                  '/assets/aistudio/Screenshot_2026-12-07_at_10-56-37__6__Instagram_2170d8c3.png',
                'news-hackathon-casablanca':
                  '/assets/aistudio/snapshot_f6e56c08.jpg',
              };
              const thumbSrc = resolveAssetUrl(item.imageUrl || thumbMap[item.id] || '');
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#1B2775]/15 bg-white transition-colors hover:border-[#1B2775]/35"
                >
                  <div className="grid h-full grid-cols-1 sm:grid-cols-12">
                    {thumbSrc && (
                      <div className="bg-[#F3F0FA] sm:col-span-4">
                        <img
                          src={thumbSrc}
                          alt={item.title[lang]}
                          className="h-44 w-full object-cover sm:h-full"
                        />
                      </div>
                    )}
                    <div
                      className={`flex flex-col justify-between p-5 sm:p-6 ${
                        thumbSrc ? 'sm:col-span-8' : 'sm:col-span-12'
                      }`}
                    >
                      <div>
                        {/* Unboxed Metadata Line */}
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#4B5563]">
                          {renderStatusLabel(item.status)}
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#1B2775]">
                            {t.newsCategories[item.category]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            {item.dateLabel[lang]}
                          </span>
                        </div>

                        <h3 className="mt-3 text-lg font-bold leading-snug text-[#111827]">
                          {item.title[lang]}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                          {item.summary[lang]}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#1B2775]/10 pt-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563]">
                          <MapPin className="h-3.5 w-3.5 text-[#1B2775]" aria-hidden="true" />
                          {item.roomOrLocation[lang]}
                        </span>

                        <button
                          type="button"
                          onClick={() => onSelectNews(item)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B2775] whitespace-nowrap shrink-0 hover:underline"
                        >
                          <span>{t.newsReadMore}</span>
                          <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Accessible Detail Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onSelectNews(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#1B2775]/20 bg-white p-6 shadow-xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                {renderStatusLabel(selectedItem.status)}
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#1B2775]">
                  {t.newsCategories[selectedItem.category]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedItem.dateLabel[lang]}</span>
              </div>

              <button
                type="button"
                onClick={() => onSelectNews(null)}
                aria-label={t.newsModalClose}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1B2775]/15 text-[#1B2775] transition-colors hover:bg-[#F3F0FA]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <h3
              id="news-modal-title"
              className="mt-4 text-xl font-bold leading-snug text-[#1B2775] sm:text-2xl"
            >
              {selectedItem.title[lang]}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#374151] sm:text-base">
              {selectedItem.details[lang]}
            </p>

            <div className="mt-6 rounded-xl bg-[#F3F0FA] p-5">
              <h4 className="text-sm font-bold text-[#1B2775]">{t.newsModalHighlights}</h4>
              <ul className="mt-3 space-y-2 text-sm text-[#1F2937]">
                {selectedItem.highlights.map((hl, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1B2775]"
                      aria-hidden="true"
                    />
                    <span>{hl[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#1B2775]/10 pt-4 text-xs text-[#4B5563]">
              <div>
                <span className="font-semibold text-[#1B2775]">
                  {t.newsModalInstructor}:{' '}
                </span>
                <span>{selectedItem.instructor}</span>
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                <span>{selectedItem.roomOrLocation[lang]}</span>
              </div>

              <button
                type="button"
                onClick={() => onSelectNews(null)}
                className="rounded-lg bg-[#1B2775] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#131C57]"
              >
                {t.newsModalClose}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
