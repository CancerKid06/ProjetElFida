import React, { useEffect, useMemo, useState } from 'react';
import {
  Lock,
  LogOut,
  Bookmark,
  CheckCircle2,
  FileText,
  Terminal,
  ExternalLink,
  ClipboardCheck,
  Search,
  Send,
  X,
  Calendar,
  MapPin,
} from 'lucide-react';
import type {
  AuthSession,
  InstructorQuestion,
  Language,
  ResourceType,
  SessionResource,
  TimetableSession,
  TrackId,
  TrainingTrack,
} from '../types/portal';
import type { Translations } from '../data/translations';
import {
  PORTAL_PUBLIC_CONFIG,
  sanitizeControlledText,
  validateSafeExternalUrl,
} from '../security/owaspGuards';
import { LoginCard } from './LoginCard';
import { resolveApiUrl } from '../utils/apiUrl';

interface StudentPortalProps {
  lang: Language;
  t: Translations;
  session: AuthSession | null;
  authToken: string | null;
  adminConfigured: boolean;
  adminEmail: string;
  backendOnline?: boolean;
  tracks: TrainingTrack[];
  resources: SessionResource[];
  timetable: TimetableSession[];
  questions: InstructorQuestion[];
  initialTrackFilter: TrackId | 'all';
  onTrackFilterChange: (track: TrackId | 'all') => void;
  onAuthSuccess: (token: string, session: AuthSession) => void;
  onAdminClaimed: () => void;
  onLogout: () => void;
  onQuestionsUpdated: (next: InstructorQuestion[]) => void;
}

type WorkspaceTab = 'resources' | 'timetable' | 'questions';

export const StudentPortal: React.FC<StudentPortalProps> = ({
  lang,
  t,
  session,
  authToken,
  adminConfigured,
  adminEmail,
  backendOnline = true,
  tracks,
  resources,
  timetable,
  questions,
  initialTrackFilter,
  onTrackFilterChange,
  onAuthSuccess,
  onAdminClaimed,
  onLogout,
  onQuestionsUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('resources');
  const [weekFilter, setWeekFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<ResourceType | 'all'>('all');
  const [resourceSearch, setResourceSearch] = useState('');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(['res-sec-01']);
  const [completedIds, setCompletedIds] = useState<string[]>(['res-web-01']);
  const [previewResource, setPreviewResource] = useState<SessionResource | null>(null);

  const [qSubject, setQSubject] = useState('');
  const [qBody, setQBody] = useState('');
  const [qError, setQError] = useState<string | null>(null);
  const [qSuccess, setQSuccess] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && previewResource) {
        setPreviewResource(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewResource]);

  const handleResourceSearch = (raw: string) => {
    const { value } = sanitizeControlledText(raw, PORTAL_PUBLIC_CONFIG.maxSearchLength);
    setResourceSearch(value);
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCompleted = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !authToken) {
      return;
    }

    setQError(null);
    setQSuccess(false);

    const cleanSubject = sanitizeControlledText(
      qSubject,
      PORTAL_PUBLIC_CONFIG.maxQuestionSubjectLength
    );
    const cleanBody = sanitizeControlledText(
      qBody,
      PORTAL_PUBLIC_CONFIG.maxQuestionBodyLength
    );

    if (cleanSubject.value.trim().length < 4 || cleanBody.value.trim().length < 10) {
      setQError(t.questionsValidationError);
      return;
    }

    const res = await fetch(resolveApiUrl('/api/questions'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        subject: cleanSubject.value.trim(),
        message: cleanBody.value.trim(),
        trackId: initialTrackFilter === 'all' ? session.trackId : initialTrackFilter,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      onQuestionsUpdated([data.question, ...questions]);
      setQSubject('');
      setQBody('');
      setQSuccess(true);
    } else {
      setQError(t.questionsValidationError);
    }
  };

  const availableWeeks = useMemo(
    () => Array.from(new Set(resources.map((r) => r.week))).sort(),
    [resources]
  );

  const filteredResources = useMemo(() => {
    return resources.filter((res) => {
      if (initialTrackFilter !== 'all' && res.trackId !== initialTrackFilter) return false;
      if (weekFilter !== 'all' && res.week !== weekFilter) return false;
      if (typeFilter !== 'all' && res.type !== typeFilter) return false;
      const q = resourceSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        res.title[lang].toLowerCase().includes(q) ||
        res.description[lang].toLowerCase().includes(q)
      );
    });
  }, [resources, initialTrackFilter, weekFilter, typeFilter, resourceSearch, lang]);

  const resourceTypeIcon = (type: ResourceType) => {
    switch (type) {
      case 'pdf':
        return <FileText className="h-4 w-4 text-[#1B2775]" aria-hidden="true" />;
      case 'lab':
        return <Terminal className="h-4 w-4 text-[#1B2775]" aria-hidden="true" />;
      case 'link':
        return <ExternalLink className="h-4 w-4 text-[#1B2775]" aria-hidden="true" />;
      case 'assignment':
        return <ClipboardCheck className="h-4 w-4 text-[#1B2775]" aria-hidden="true" />;
    }
  };

  return (
    <section
      id="section-student"
      aria-labelledby="student-portal-heading"
      className="bg-[#F3F0FA]/60 py-12 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="student-portal-heading"
            className="text-2xl font-bold tracking-tight text-[#1B2775] sm:text-3xl"
          >
            {t.portalSectionTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#374151] sm:text-base">
            {t.portalSectionSubtitle}
          </p>
        </div>

        {/* Unauthenticated View: Clean Email Login & Registration (Zero Testing Controls) */}
        {!session ? (
          <div className="mt-8 mx-auto max-w-xl rounded-2xl border border-[#1B2775]/15 bg-white p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1B2775] text-[#F2BE22]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#111827]">{t.loginHeading}</h3>
                <p className="text-xs text-[#4B5563] sm:text-sm">{t.loginSubheading}</p>
              </div>
            </div>

            <LoginCard
              lang={lang}
              t={t}
              tracks={tracks}
              adminConfigured={adminConfigured}
              adminEmail={adminEmail}
              backendOnline={backendOnline}
              onAuthSuccess={(token, nextSession) => {
                setActiveTab('resources');
                onAuthSuccess(token, nextSession);
              }}
              onAdminClaimed={onAdminClaimed}
            />
          </div>
        ) : (
          /* Authenticated Workspace */
          <div className="mt-8 space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1B2775]/15 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1B2775]">
                  <span>
                    {session.role === 'admin'
                      ? t.workspaceRoleAdmin
                      : t.workspaceRoleStudent}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{session.email}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t.workspaceCohort}: {session.cohort}
                  </span>
                </div>
                <h3 className="mt-1 text-xl font-bold text-[#111827]">
                  {session.displayName[lang]}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#4B5563] tabular-nums">
                  {t.workspaceAttendance}: {session.attendanceRate}%
                </p>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#1B2775]/20 bg-[#F3F0FA] px-4 py-2 text-xs font-bold text-[#1B2775] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B2775] hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{t.workspaceSignOut}</span>
              </button>
            </div>

            <div
              role="tablist"
              aria-label={t.portalSectionTitle}
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'resources', label: t.workspaceTabResources },
                  { id: 'timetable', label: t.workspaceTabTimetable },
                  { id: 'questions', label: t.workspaceTabQuestions },
                ] as Array<{ id: WorkspaceTab; label: string }>
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[42px] rounded-lg px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-colors sm:text-sm ${
                      active
                        ? 'bg-[#1B2775] text-white'
                        : 'border border-[#1B2775]/15 bg-white text-[#374151] hover:bg-[#E9E3F5]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'resources' && (
              <div className="rounded-2xl border border-[#1B2775]/15 bg-white p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <label
                      htmlFor="filter-track-select"
                      className="block text-xs font-semibold text-[#4B5563]"
                    >
                      {t.resourcesFilterTrack}
                    </label>
                    <select
                      id="filter-track-select"
                      value={initialTrackFilter}
                      onChange={(e) => onTrackFilterChange(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm text-[#111827]"
                    >
                      <option value="all">{t.resourcesAllTracks}</option>
                      {tracks.map((tr) => (
                        <option key={tr.id} value={tr.id}>
                          {tr.title[lang]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <label
                      htmlFor="filter-week-select"
                      className="block text-xs font-semibold text-[#4B5563]"
                    >
                      {t.resourcesFilterWeek}
                    </label>
                    <select
                      id="filter-week-select"
                      value={weekFilter}
                      onChange={(e) => setWeekFilter(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm text-[#111827]"
                    >
                      <option value="all">{t.resourcesAllWeeks}</option>
                      {availableWeeks.map((wk) => (
                        <option key={wk} value={wk}>
                          {wk}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-5">
                    <label
                      htmlFor="resource-search-input"
                      className="block text-xs font-semibold text-[#4B5563]"
                    >
                      {t.newsSearchLabel}
                    </label>
                    <div className="relative mt-1">
                      <Search
                        className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#4B5563]"
                        aria-hidden="true"
                      />
                      <input
                        id="resource-search-input"
                        type="search"
                        value={resourceSearch}
                        maxLength={PORTAL_PUBLIC_CONFIG.maxSearchLength}
                        onChange={(e) => handleResourceSearch(e.target.value)}
                        placeholder={t.resourcesSearchPlaceholder}
                        className="min-h-[42px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] ps-9 pe-3 text-sm text-[#111827]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-[#1B2775]/10 pb-4">
                  {(['all', 'pdf', 'lab', 'link', 'assignment'] as const).map((rt) => {
                    const active = typeFilter === rt;
                    return (
                      <button
                        key={rt}
                        type="button"
                        onClick={() => setTypeFilter(rt)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-[#1B2775] text-white'
                            : 'bg-[#F3F0FA] text-[#1B2775] hover:bg-[#E9E3F5]'
                        }`}
                      >
                        {t.resourcesTypes[rt]}
                      </button>
                    );
                  })}
                </div>

                {filteredResources.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#4B5563]">
                    {t.resourcesEmpty}
                  </p>
                ) : (
                  <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {filteredResources.map((res) => {
                      const isBookmarked = bookmarkedIds.includes(res.id);
                      const isDone = completedIds.includes(res.id);
                      const trackObj = tracks.find((tr) => tr.id === res.trackId);
                      const urlValidation = res.safeUrl
                        ? validateSafeExternalUrl(res.safeUrl)
                        : { valid: false, safeHref: null };

                      return (
                        <article
                          key={res.id}
                          className="flex flex-col justify-between rounded-xl border border-[#1B2775]/15 bg-[#F8F9FC] p-5"
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
                              <div className="flex items-center gap-2 font-semibold text-[#1B2775]">
                                {resourceTypeIcon(res.type)}
                                <span>{t.resourcesTypes[res.type]}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">{res.week}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">{res.durationOrSize}</span>
                              </div>
                              {trackObj && (
                                <span className="text-xs font-medium text-[#4B5563]">
                                  {trackObj.code}
                                </span>
                              )}
                            </div>

                            <h4 className="mt-2.5 text-base font-bold text-[#111827]">
                              {res.title[lang]}
                            </h4>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                              {res.description[lang]}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1B2775]/10 pt-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleCompleted(res.id)}
                                aria-pressed={isDone}
                                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                  isDone
                                    ? 'bg-[#0F5132] text-white'
                                    : 'border border-[#1B2775]/20 bg-white text-[#1B2775] hover:bg-[#E9E3F5]'
                                }`}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isDone ? t.resourcesDoneLabel : t.resourcesMarkDone}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleBookmark(res.id)}
                                aria-pressed={isBookmarked}
                                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                  isBookmarked
                                    ? 'bg-[#F2BE22] text-[#131C57]'
                                    : 'border border-[#1B2775]/20 bg-white text-[#1B2775] hover:bg-[#E9E3F5]'
                                }`}
                              >
                                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {isBookmarked ? t.resourcesBookmarked : t.resourcesBookmark}
                                </span>
                              </button>
                            </div>

                            {urlValidation.valid && urlValidation.safeHref ? (
                              <a
                                href={urlValidation.safeHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B2775] hover:underline"
                              >
                                <span>{t.resourcesSafeLinkBtn}</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPreviewResource(res)}
                                className="text-xs font-bold text-[#1B2775] hover:underline"
                              >
                                {t.resourcesPreviewBtn}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'timetable' && (
              <div className="rounded-2xl border border-[#1B2775]/15 bg-white p-5 sm:p-6">
                <h3 className="text-lg font-bold text-[#1B2775]">{t.timetableHeading}</h3>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {timetable.map((slot) => (
                    <div
                      key={slot.id}
                      className="rounded-xl border border-[#1B2775]/15 bg-[#F8F9FC] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#1B2775]">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {slot.dayLabel[lang]}
                        </span>
                        <span className="font-mono-tabular font-semibold text-[#111827]">
                          {slot.timeRange}
                        </span>
                      </div>
                      <h4 className="mt-2 text-base font-bold text-[#111827]">
                        {slot.topic[lang]}
                      </h4>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4B5563]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#1B2775]" aria-hidden="true" />
                          {slot.room[lang]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{slot.instructor}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#1B2775]">
                          {slot.mode === 'in-person'
                            ? t.timetableModeInPerson
                            : t.timetableModeHybrid}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'questions' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#1B2775]/15 bg-white p-5 sm:p-6 lg:col-span-6">
                  <h3 className="text-lg font-bold text-[#1B2775]">{t.questionsHeading}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
                    {t.questionsSubheading}
                  </p>

                  {qError && (
                    <div
                      role="alert"
                      className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-900"
                    >
                      {qError}
                    </div>
                  )}
                  {qSuccess && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900"
                    >
                      {t.questionsSuccess}
                    </div>
                  )}

                  <form onSubmit={handleQuestionSubmit} className="mt-4 space-y-4">
                    <div>
                      <label
                        htmlFor="question-subject"
                        className="block text-xs font-semibold text-[#111827]"
                      >
                        {t.questionsSubjectLabel}
                      </label>
                      <input
                        id="question-subject"
                        type="text"
                        value={qSubject}
                        maxLength={PORTAL_PUBLIC_CONFIG.maxQuestionSubjectLength}
                        onChange={(e) => setQSubject(e.target.value)}
                        placeholder={t.questionsSubjectPlaceholder}
                        className="mt-1 min-h-[42px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm text-[#111827]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="question-body"
                        className="block text-xs font-semibold text-[#111827]"
                      >
                        {t.questionsBodyLabel}
                      </label>
                      <textarea
                        id="question-body"
                        rows={4}
                        value={qBody}
                        maxLength={PORTAL_PUBLIC_CONFIG.maxQuestionBodyLength}
                        onChange={(e) => setQBody(e.target.value)}
                        placeholder={t.questionsBodyPlaceholder}
                        className="mt-1 w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] p-3 text-sm text-[#111827]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B2775] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#131C57]"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{t.questionsSubmit}</span>
                    </button>
                  </form>
                </div>

                <div className="space-y-3 lg:col-span-6">
                  {questions.map((q) => (
                    <article
                      key={q.id}
                      className="rounded-xl border border-[#1B2775]/15 bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
                        <span className="font-semibold text-[#1B2775]">{q.authorName}</span>
                        <span className="font-mono-tabular">{q.createdAt}</span>
                      </div>
                      <h4 className="mt-2 text-sm font-bold text-[#111827]">{q.subject}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-[#374151]">{q.message}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {previewResource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewResource(null);
          }}
        >
          <div className="w-full max-w-xl rounded-2xl border border-[#1B2775]/20 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono-tabular text-xs font-semibold text-[#1B2775]">
                  {previewResource.week} · {previewResource.durationOrSize}
                </div>
                <h3
                  id="resource-preview-title"
                  className="mt-1 text-lg font-bold text-[#111827]"
                >
                  {previewResource.title[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                aria-label={t.newsModalClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1B2775]/15 text-[#1B2775] hover:bg-[#F3F0FA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#374151]">
              {previewResource.description[lang]}
            </p>

            {previewResource.codePreview && (
              <pre
                dir="ltr"
                className="mt-4 overflow-x-auto rounded-xl bg-[#0F172A] p-4 font-mono-tabular text-xs leading-relaxed text-[#F8FAFC]"
              >
                <code>{previewResource.codePreview}</code>
              </pre>
            )}

            <button
              type="button"
              onClick={() => setPreviewResource(null)}
              className="mt-5 rounded-lg bg-[#1B2775] px-4 py-2 text-xs font-bold text-white hover:bg-[#131C57]"
            >
              {t.newsModalClose}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
