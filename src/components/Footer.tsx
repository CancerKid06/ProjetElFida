import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import type { Language, PortalSection, PortalSiteInfo } from '../types/portal';
import type { Translations } from '../data/translations';
import { AcademyEmblem } from './AcademyEmblem';

interface FooterProps {
  lang: Language;
  t: Translations;
  siteInfo: PortalSiteInfo;
  isAdmin: boolean;
  onNavigate: (section: PortalSection) => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  t,
  siteInfo,
  isAdmin,
  onNavigate,
}) => {
  const phoneDigits = siteInfo.phone.replace(/\s+/g, '');

  return (
    <footer className="bg-[#1B2775] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <AcademyEmblem lang={lang} className="h-12 w-12 shrink-0" />
              <div>
                <div className="text-base font-bold text-white">{t.brandFull}</div>
                <div className="text-xs font-medium text-[#F2BE22]">{t.partnersLabel}</div>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85">
              {t.footerMission}
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-sm font-bold text-[#F2BE22]">{t.footerAddressTitle}</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-white/90">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F2BE22]" aria-hidden="true" />
                <span>{siteInfo.address[lang]}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#F2BE22]" aria-hidden="true" />
                <a
                  href={`tel:${phoneDigits}`}
                  dir="ltr"
                  className="font-mono-tabular font-semibold hover:underline"
                >
                  {siteInfo.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#F2BE22]" aria-hidden="true" />
                <a
                  href={`mailto:${siteInfo.email}`}
                  dir="ltr"
                  className="font-mono-tabular text-xs font-medium hover:underline sm:text-sm"
                >
                  {siteInfo.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-bold text-[#F2BE22]">{t.footerLinksTitle}</h2>
            <ul className="mt-3 space-y-2 text-sm text-white/90">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#F2BE22] hover:underline"
                >
                  {t.navHome}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="hover:text-[#F2BE22] hover:underline"
                >
                  {t.navNews}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tracks')}
                  className="hover:text-[#F2BE22] hover:underline"
                >
                  {t.navTracks}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('student')}
                  className="hover:text-[#F2BE22] hover:underline"
                >
                  {t.navStudent}
                </button>
              </li>
              {isAdmin && (
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('admin')}
                    className="font-semibold text-[#F2BE22] hover:underline"
                  >
                    {t.navAdmin}
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-xs text-white/80">
          <p>{t.footerCopyright}</p>
        </div>
      </div>
    </footer>
  );
};
