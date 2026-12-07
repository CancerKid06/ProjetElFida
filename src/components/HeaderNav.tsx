import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AuthSession, Language, PortalSection } from '../types/portal';
import type { Translations } from '../data/translations';
import { AcademyEmblem } from './AcademyEmblem';

interface HeaderNavProps {
  lang: Language;
  t: Translations;
  activeSection: PortalSection;
  session: AuthSession | null;
  onToggleLang: (nextLang: Language) => void;
  onNavigate: (section: PortalSection) => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  lang,
  t,
  activeSection,
  session,
  onToggleLang,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ id: PortalSection; label: string }> = [
    { id: 'home', label: t.navHome },
    { id: 'news', label: t.navNews },
    { id: 'tracks', label: t.navTracks },
    { id: 'student', label: t.navStudent },
  ];

  if (session?.role === 'admin') {
    navItems.push({ id: 'admin', label: t.navAdmin });
  }

  const handleNavClick = (section: PortalSection) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1B2775]/12 bg-white/95 backdrop-blur-sm">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:rounded-lg focus:bg-[#1B2775] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {t.skipToContent}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex min-w-0 shrink-0 items-center gap-3 text-start transition-opacity hover:opacity-90"
        >
          <AcademyEmblem lang={lang} className="h-10 w-10 shrink-0" />
          <span className="truncate text-base font-bold tracking-tight text-[#1B2775] sm:text-lg whitespace-nowrap">
            {t.brandShort}
          </span>
        </button>

        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Navigation principale'}
          className="hidden items-center gap-6 lg:flex"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#1B2775]'
                    : 'text-[#4B5563] hover:text-[#1B2775]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#F2BE22]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label={t.langToggleLabel}
            className="flex items-center rounded-lg border border-[#1B2775]/15 bg-[#F3F0FA] p-0.5"
          >
            <button
              type="button"
              onClick={() => onToggleLang('fr')}
              aria-pressed={lang === 'fr'}
              className={`rounded-md px-2.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                lang === 'fr'
                  ? 'bg-[#1B2775] text-white'
                  : 'text-[#1B2775] hover:bg-white/70'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('ar')}
              aria-pressed={lang === 'ar'}
              className={`rounded-md px-2.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                lang === 'ar'
                  ? 'bg-[#1B2775] text-white'
                  : 'text-[#1B2775] hover:bg-white/70'
              }`}
            >
              AR
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              handleNavClick(session?.role === 'admin' ? 'admin' : 'student')
            }
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#1B2775] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#131C57]"
          >
            {session?.role === 'admin'
              ? t.adminCta
              : session
              ? lang === 'ar'
                ? session.displayName.ar.split(' ')[0]
                : session.displayName.fr.split(' ')[0]
              : t.studentCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={
              mobileMenuOpen
                ? lang === 'ar'
                  ? 'إغلاق القائمة'
                  : 'Fermer le menu'
                : lang === 'ar'
                ? 'فتح القائمة'
                : 'Ouvrir le menu'
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1B2775]/15 text-[#1B2775] transition-colors hover:bg-[#F3F0FA] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label={lang === 'ar' ? 'قائمة الهاتف' : 'Menu mobile'}
          className="border-t border-[#1B2775]/10 bg-white px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#F3F0FA] text-[#1B2775]'
                      : 'text-[#374151] hover:bg-[#F8F9FC]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="h-2 w-2 rounded-full bg-[#F2BE22]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
