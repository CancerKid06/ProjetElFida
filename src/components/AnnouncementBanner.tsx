import React from 'react';
import { ArrowRight, ArrowLeft, X, Megaphone } from 'lucide-react';
import type { Language } from '../types/portal';
import type { Translations } from '../data/translations';

interface AnnouncementBannerProps {
  lang: Language;
  t: Translations;
  bannerText: string;
  visible: boolean;
  onDismiss: () => void;
  onOpenFeaturedNews: () => void;
}

export const AnnouncementBanner: React.FC<AnnouncementBannerProps> = ({
  lang,
  t,
  bannerText,
  visible,
  onDismiss,
  onOpenFeaturedNews,
}) => {
  if (!visible || !bannerText) {
    return null;
  }

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div
      role="region"
      aria-label={lang === 'ar' ? 'إعلان هام' : 'Annonce importante'}
      className="border-b border-[#F2BE22]/40 bg-[#1B2775] text-white"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3 text-xs sm:text-sm">
          <Megaphone className="h-4 w-4 shrink-0 text-[#F2BE22]" aria-hidden="true" />
          <p className="truncate font-medium text-white/95">{bannerText}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenFeaturedNews}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#F2BE22] px-3 py-1 text-xs font-bold text-[#131C57] whitespace-nowrap shrink-0 transition-colors hover:bg-[#f7cd4d]"
          >
            <span>{t.bannerAction}</span>
            <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.bannerDismiss}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
