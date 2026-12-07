import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Code2,
  Shield,
  Megaphone,
  Palette,
  ShoppingBag,
  BarChart3,
  ChevronRight,
  ChevronLeft,
  Calendar,
  LogOut,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import type {
  AuthSession,
  Language,
  NewsItem,
  PortalSection,
  PortalSiteInfo,
  TrackId,
  TrainingTrack,
} from '../types/portal';
import type { Translations } from '../data/translations';
import { AcademyEmblem } from './AcademyEmblem';
import { LoginCard } from './LoginCard';
import { resolveAssetUrl } from '../utils/assetUrl';

interface HeroSectionProps {
  lang: Language;
  t: Translations;
  siteInfo: PortalSiteInfo;
  session: AuthSession | null;
  adminConfigured: boolean;
  adminEmail: string;
  backendOnline?: boolean;
  tracks: TrainingTrack[];
  featuredNews: NewsItem[];
  onNavigate: (section: PortalSection) => void;
  onSelectNews: (item: NewsItem) => void;
  onOpenTrackResources: (trackId: TrackId) => void;
  onAuthSuccess: (token: string, session: AuthSession) => void;
  onAdminClaimed: () => void;
  onLogout: () => void;
}

const CAMPUS_WORKSHOP_IMG =
  '/assets/aistudio/Screenshot_2026-12-07_at_10-56-53__6__Instagram_f77e0b2e.png';
const CAMPUS_BUILDING_IMG =
  '/assets/aistudio/Screenshot_2026-12-07_at_10-56-28__6__Instagram_bf109f3b.png';

const TRACK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'web-dev': Code2,
  cybersecurity: Shield,
  'digital-marketing': Megaphone,
  'graphic-design': Palette,
  ecommerce: ShoppingBag,
  'data-analytics': BarChart3,
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  t,
  siteInfo,
  session,
  adminConfigured,
  adminEmail,
  backendOnline = true,
  tracks,
  featuredNews,
  onNavigate,
  onSelectNews,
  onOpenTrackResources,
  onAuthSuccess,
  onAdminClaimed,
  onLogout,
}) => {
  const [workshopImgError, setWorkshopImgError] = useState(false);
  const [buildingImgError, setBuildingImgError] = useState(false);

  const ChevronIcon = lang === 'ar' ? ChevronLeft : ChevronRight;
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const leadNews = featuredNews[0];
  const examNews = featuredNews[1];
  const phoneDigits = siteInfo.phone.replace(/\s+/g, '');

  return (
    <section
      id="section-home"
      aria-labelledby="hero-heading"
      className="border-b border-[#1B2775]/10 bg-gradient-to-b from-[#F3F0FA] via-[#F8F9FC] to-white"
    >
      {/* Clean Institutional Partner Line (No Accessibility/OWASP Strip) */}
      <div className="border-b border-[#1B2775]/10 bg-white/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs text-[#1B2775] sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold">
            <span>{t.partnersLabel}</span>
            <span aria-hidden="true" className="text-[#1B2775]/35">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-[#374151]">
              <MapPin className="h-3.5 w-3.5 text-[#1B2775]" aria-hidden="true" />
              {siteInfo.address[lang]}
            </span>
          </div>

          <a
            href={`tel:${phoneDigits}`}
            dir="ltr"
            className="inline-flex items-center gap-1.5 font-mono-tabular font-semibold text-[#1B2775] hover:underline"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            {siteInfo.phone}
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold tracking-wide text-[#3F2382] sm:text-sm">
            {siteInfo.heroEyebrow[lang]}
          </p>
          <h1
            id="hero-heading"
            style={{ textWrap: 'balance' }}
            className="mt-2 text-2xl font-bold leading-tight tracking-tight text-[#1B2775] sm:text-3xl lg:text-4xl"
          >
            {siteInfo.heroTitle[lang]}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#374151] sm:text-base">
            {siteInfo.heroSubtitle[lang]}
          </p>
        </div>

        {/* 3-Column Portal Hub */}
        <div className="mt-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-7">
          {/* LEFT COLUMN: Actualités & Campus Stats */}
          <div className="space-y-4 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1B2775] sm:text-lg">
                {lang === 'ar' ? 'المستجدات والأنشطة' : 'Actualités & Événements'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('news')}
                className="text-xs font-bold text-[#3F2382] hover:underline"
              >
                {lang === 'ar' ? 'عرض الكل' : 'Tout voir'}
              </button>
            </div>

            {leadNews && (
              <article className="overflow-hidden rounded-xl border border-[#1B2775]/15 bg-white shadow-xs transition-colors hover:border-[#1B2775]/35">
                <div className="grid grid-cols-12 items-stretch">
                  <div className="col-span-5 bg-[#1B2775]">
                    {!workshopImgError ? (
                      <img
                        src={resolveAssetUrl(leadNews.imageUrl || CAMPUS_WORKSHOP_IMG)}
                        alt={leadNews.title[lang]}
                        onError={() => setWorkshopImgError(true)}
                        className="h-full min-h-[112px] w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full min-h-[112px] items-center justify-center p-2">
                        <AcademyEmblem lang={lang} className="h-12 w-12" />
                      </div>
                    )}
                  </div>
                  <div className="col-span-7 flex flex-col justify-between p-3.5">
                    <div>
                      <div className="text-[11px] font-bold text-[#9A6B00]">
                        {t.newsStatuses[leadNews.status]} · {leadNews.dateLabel[lang]}
                      </div>
                      <h3 className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-[#111827] sm:text-sm">
                        {leadNews.title[lang]}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectNews(leadNews)}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#1B2775] hover:underline"
                    >
                      <span>{t.newsReadMore}</span>
                      <ArrowIcon className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            )}

            {examNews && (
              <article className="overflow-hidden rounded-xl border border-[#1B2775]/15 bg-white shadow-xs transition-colors hover:border-[#1B2775]/35">
                <div className="grid grid-cols-12 items-stretch">
                  <div className="col-span-5 bg-[#F3F0FA]">
                    {!buildingImgError ? (
                      <img
                        src={resolveAssetUrl(examNews.imageUrl || CAMPUS_BUILDING_IMG)}
                        alt={examNews.title[lang]}
                        onError={() => setBuildingImgError(true)}
                        className="h-full min-h-[104px] w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full min-h-[104px] items-center justify-center p-2">
                        <AcademyEmblem lang={lang} className="h-12 w-12" />
                      </div>
                    )}
                  </div>
                  <div className="col-span-7 flex flex-col justify-between p-3.5">
                    <div>
                      <div className="text-[11px] font-semibold text-[#1B2775]">
                        {t.newsCategories[examNews.category]} · {examNews.dateLabel[lang]}
                      </div>
                      <h3 className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-[#111827] sm:text-sm">
                        {examNews.title[lang]}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectNews(examNews)}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#1B2775] hover:underline"
                    >
                      <span>{t.newsReadMore}</span>
                      <ArrowIcon className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            )}

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-[#1B2775]/15 bg-white p-3 text-center">
                <div className="text-sm font-bold text-[#1B2775] tabular-nums">
                  {tracks.length} {lang === 'ar' ? 'تخصصات' : 'Filières'}
                </div>
                <div className="mt-0.5 text-[11px] text-[#4B5563]">
                  {lang === 'ar' ? 'مسارات معتمدة' : 'Accréditées'}
                </div>
              </div>
              <div className="rounded-xl border border-[#1B2775]/15 bg-white p-3 text-center">
                <div className="text-sm font-bold text-[#1B2775] tabular-nums">
                  {siteInfo.traineesCountLabel[lang]}
                </div>
                <div className="mt-0.5 text-[11px] text-[#4B5563]">
                  {lang === 'ar' ? 'متدرب نشط' : 'Actifs INDH'}
                </div>
              </div>
              <div className="rounded-xl border border-[#1B2775]/15 bg-white p-3 text-center">
                <div className="text-sm font-bold text-[#1B2775]">
                  {t.kpis.accessValue}
                </div>
                <div className="mt-0.5 text-[11px] text-[#4B5563]">
                  {lang === 'ar' ? 'بالمجان 100%' : '100% Gratuit'}
                </div>
              </div>
            </div>
          </div>

          {/* CENTER SPOTLIGHT: Gold-Rimmed Login / Account Card */}
          <div className="relative mt-6 lg:col-span-4 lg:mt-4">
            <div className="relative rounded-2xl border-2 border-[#F2BE22] bg-white px-5 pb-6 pt-14 shadow-md sm:px-6">
              <div className="absolute -top-10 start-1/2 -translate-x-1/2 rtl:translate-x-1/2">
                <div className="rounded-full border-2 border-[#F2BE22] bg-[#1B2775] p-0.5 shadow-md">
                  <AcademyEmblem lang={lang} className="h-20 w-20" />
                </div>
              </div>

              <div className="text-center">
                <h2 className="text-lg font-bold tracking-tight text-[#1B2775] sm:text-xl">
                  {session?.role === 'admin'
                    ? lang === 'ar'
                      ? 'فضاء الإدارة'
                      : 'ESPACE ADMIN'
                    : lang === 'ar'
                    ? 'فضاء الطالب'
                    : 'ESPACE ÉTUDIANT'}
                </h2>
                <p className="mt-1 text-xs text-[#4B5563]">
                  {session?.role === 'admin'
                    ? lang === 'ar'
                      ? 'صلاحية كاملة لتدبير محتوى البوابة والأمان'
                      : 'Gestion complète du portail et contrôle de sécurité'
                    : lang === 'ar'
                    ? 'ولوج آمن بالبريد الإلكتروني إلى الدروس والموارد'
                    : 'Accédez à vos cours, ressources et sessions par e-mail'}
                </p>
              </div>

              <div className="mt-4">
                {!session ? (
                  <LoginCard
                    lang={lang}
                    t={t}
                    tracks={tracks}
                    adminConfigured={adminConfigured}
                    adminEmail={adminEmail}
                    backendOnline={backendOnline}
                    compact
                    onAuthSuccess={onAuthSuccess}
                    onAdminClaimed={onAdminClaimed}
                  />
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[#1B2775]/15 bg-[#F3F0FA] p-4 text-center">
                      <div className="text-xs font-bold text-[#3F2382]">
                        {session.role === 'admin'
                          ? t.workspaceRoleAdmin
                          : t.workspaceRoleStudent}{' '}
                        · <span className="font-mono-tabular">{session.email}</span>
                      </div>
                      <div className="mt-1 text-base font-bold text-[#111827]">
                        {session.displayName[lang]}
                      </div>
                      <div className="mt-1 text-xs text-[#4B5563] tabular-nums">
                        {session.cohort}
                      </div>
                    </div>

                    {session.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => onNavigate('admin')}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#F2BE22] px-4 py-2.5 text-sm font-bold text-[#131C57] transition-colors hover:bg-[#f6cc4c]"
                      >
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        <span>{t.adminCta}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onNavigate('student')}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B2775] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#131C57]"
                    >
                      <span>
                        {lang === 'ar' ? 'فتح موارد الحصص' : 'Ouvrir les ressources'}
                      </span>
                      <ArrowIcon className="h-4 w-4 text-[#F2BE22]" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={onLogout}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#1B2775]/20 bg-white px-4 py-2 text-xs font-bold text-[#1B2775] transition-colors hover:bg-[#F3F0FA]"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>{t.workspaceSignOut}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Nos Filières Quick Launcher */}
          <div className="space-y-3 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1B2775] sm:text-lg">
                {lang === 'ar' ? 'تخصصاتنا' : 'Nos Filières'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('tracks')}
                className="text-xs font-bold text-[#3F2382] hover:underline"
              >
                {lang === 'ar' ? 'التفاصيل' : 'Détails'}
              </button>
            </div>

            <div className="space-y-2">
              {tracks.slice(0, 6).map((track) => {
                const IconComp = TRACK_ICONS[track.id] || Code2;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onOpenTrackResources(track.id)}
                    className="flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-[#1B2775]/12 bg-white px-3.5 py-2 text-start shadow-2xs transition-colors hover:border-[#1B2775]/40 hover:bg-[#F3F0FA]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E9E3F5] text-[#1B2775]">
                        <IconComp className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-[#111827]">
                          {track.title[lang]}
                        </div>
                        <div className="text-[11px] text-[#4B5563] tabular-nums">
                          {track.modulesCount} {t.tracksModulesUnit} · {track.room[lang]}
                        </div>
                      </div>
                    </div>
                    <ChevronIcon
                      className="h-4 w-4 shrink-0 text-[#1B2775]"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {leadNews && (
              <button
                type="button"
                onClick={() => onSelectNews(leadNews)}
                className="flex w-full items-center gap-3 rounded-xl border border-[#F2BE22]/60 bg-[#F2BE22]/15 px-4 py-3 text-start transition-colors hover:bg-[#F2BE22]/25"
              >
                <Calendar className="h-4 w-4 shrink-0 text-[#1B2775]" aria-hidden="true" />
                <div className="min-w-0 text-xs">
                  <div className="truncate font-bold text-[#1B2775]">
                    {leadNews.title[lang]}
                  </div>
                  <div className="text-[#374151] tabular-nums">
                    {leadNews.dateLabel[lang]} · {leadNews.roomOrLocation[lang]}
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
