import React, { useEffect, useState } from 'react';
import type {
  AuthSession,
  InstructorQuestion,
  Language,
  NewsItem,
  PortalContentPayload,
  PortalSection,
  TrackId,
} from './types/portal';
import { TRANSLATIONS } from './data/translations';
import { DEFAULT_PORTAL_CONTENT } from './data/defaultContent';
import { requireRole } from './security/owaspGuards';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeaderNav } from './components/HeaderNav';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import { HeroSection } from './components/HeroSection';
import { NewsSection } from './components/NewsSection';
import { TracksSection } from './components/TracksSection';
import { StudentPortal } from './components/StudentPortal';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { resolveApiUrl } from './utils/apiUrl';

export default function App() {
  const [lang, setLang] = useState<Language>('fr');
  const [activeSection, setActiveSection] = useState<PortalSection>('home');
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const [portal, setPortal] = useState<PortalContentPayload>(DEFAULT_PORTAL_CONTENT);
  const [questions, setQuestions] = useState<InstructorQuestion[]>([]);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [selectedTrackFilter, setSelectedTrackFilter] = useState<TrackId | 'all'>('all');

  // Auth held strictly in JS/React memory (never persisted to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [adminConfigured, setAdminConfigured] = useState(true);
  const [adminEmail, setAdminEmail] = useState('elfidaadmin01@gmail.com');
  const [backendOnline, setBackendOnline] = useState(true);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Load live CMS portal data & admin setup status on boot
  useEffect(() => {
    let active = true;
    const loadInitialData = async () => {
      try {
        const [portalRes, statusRes] = await Promise.all([
          fetch(resolveApiUrl('/api/portal')),
          fetch(resolveApiUrl('/api/auth/status')),
        ]);
        const portalIsJson =
          portalRes.ok && portalRes.headers.get('content-type')?.includes('application/json');
        const statusIsJson =
          statusRes.ok && statusRes.headers.get('content-type')?.includes('application/json');

        if (active && portalIsJson) {
          const portalData = (await portalRes.json()) as PortalContentPayload;
          setPortal(portalData);
        }
        if (active && statusIsJson) {
          const statusData = await statusRes.json();
          setAdminConfigured(Boolean(statusData.adminConfigured));
          if (typeof statusData.adminEmail === 'string') {
            setAdminEmail(statusData.adminEmail);
          }
          setBackendOnline(true);
        } else if (active) {
          setBackendOnline(false);
        }
      } catch {
        if (active) {
          setBackendOnline(false);
        }
        // Fallback smoothly to DEFAULT_PORTAL_CONTENT on static hosting or server restart
      }
    };
    void loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  // Load authenticated questions when signed in
  useEffect(() => {
    if (!authToken || !session) {
      setQuestions([]);
      return;
    }
    let active = true;
    const loadQuestions = async () => {
      try {
        const res = await fetch(resolveApiUrl('/api/questions'), {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (active && res.ok) {
          const data = await res.json();
          setQuestions(data.questions ?? []);
        }
      } catch {
        // Ignore transient network error
      }
    };
    void loadQuestions();
    return () => {
      active = false;
    };
  }, [authToken, session]);

  const scrollToSection = (section: PortalSection) => {
    setActiveSection(section);
    const idMap: Record<PortalSection, string> = {
      home: 'section-home',
      news: 'section-news',
      tracks: 'section-tracks',
      student: 'section-student',
      admin: 'section-admin',
    };
    const el = document.getElementById(idMap[section]);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenTrackResources = (trackId: TrackId) => {
    setSelectedTrackFilter(trackId);
    scrollToSection('student');
  };

  const handleOpenFeaturedNews = () => {
    const featured = portal.news[0];
    if (featured) {
      setSelectedNewsId(featured.id);
      scrollToSection('news');
    }
  };

  const handleAuthSuccess = (token: string, nextSession: AuthSession) => {
    setAuthToken(token);
    setSession(nextSession);
    if (nextSession.role === 'admin') {
      window.setTimeout(() => {
        scrollToSection('admin');
      }, 120);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch(resolveApiUrl('/api/auth/logout'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // Proceed clearing client memory
      }
    }
    setAuthToken(null);
    setSession(null);
    setActiveSection('home');
  };

  const handleSelectNews = (item: NewsItem | null) => {
    setSelectedNewsId(item ? item.id : null);
  };

  const isAdmin = requireRole(session, ['admin']);

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-[#111827]">
      <HeaderNav
        lang={lang}
        t={t}
        activeSection={activeSection}
        session={session}
        onToggleLang={setLang}
        onNavigate={scrollToSection}
      />

      <AnnouncementBanner
        lang={lang}
        t={t}
        bannerText={portal.siteInfo.bannerText[lang]}
        visible={portal.siteInfo.bannerVisible && !bannerDismissed}
        onDismiss={() => setBannerDismissed(true)}
        onOpenFeaturedNews={handleOpenFeaturedNews}
      />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <ErrorBoundary lang={lang}>
          <HeroSection
            lang={lang}
            t={t}
            siteInfo={portal.siteInfo}
            session={session}
            adminConfigured={adminConfigured}
            adminEmail={adminEmail}
            backendOnline={backendOnline}
            tracks={portal.tracks}
            featuredNews={portal.news}
            onNavigate={scrollToSection}
            onSelectNews={handleSelectNews}
            onOpenTrackResources={handleOpenTrackResources}
            onAuthSuccess={handleAuthSuccess}
            onAdminClaimed={() => setAdminConfigured(true)}
            onLogout={handleLogout}
          />
        </ErrorBoundary>

        <ErrorBoundary lang={lang}>
          <NewsSection
            lang={lang}
            t={t}
            items={portal.news}
            selectedNewsId={selectedNewsId}
            onSelectNews={handleSelectNews}
          />
        </ErrorBoundary>

        <ErrorBoundary lang={lang}>
          <TracksSection
            lang={lang}
            t={t}
            tracks={portal.tracks}
            onOpenTrackResources={handleOpenTrackResources}
          />
        </ErrorBoundary>

        <ErrorBoundary lang={lang}>
          <StudentPortal
            lang={lang}
            t={t}
            session={session}
            authToken={authToken}
            adminConfigured={adminConfigured}
            adminEmail={adminEmail}
            backendOnline={backendOnline}
            tracks={portal.tracks}
            resources={portal.resources}
            timetable={portal.timetable}
            questions={questions}
            initialTrackFilter={selectedTrackFilter}
            onTrackFilterChange={setSelectedTrackFilter}
            onAuthSuccess={handleAuthSuccess}
            onAdminClaimed={() => setAdminConfigured(true)}
            onLogout={handleLogout}
            onQuestionsUpdated={setQuestions}
          />
        </ErrorBoundary>

        {isAdmin && (
          <ErrorBoundary lang={lang}>
            <AdminPanel
              lang={lang}
              t={t}
              session={session}
              authToken={authToken}
              portal={portal}
              questions={questions}
              onPortalUpdated={setPortal}
              onQuestionsUpdated={setQuestions}
            />
          </ErrorBoundary>
        )}
      </main>

      <Footer
        lang={lang}
        t={t}
        siteInfo={portal.siteInfo}
        isAdmin={isAdmin}
        onNavigate={scrollToSection}
      />
    </div>
  );
}
