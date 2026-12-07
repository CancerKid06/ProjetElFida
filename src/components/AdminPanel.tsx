import React, { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  CheckCircle2,
  Newspaper,
  GraduationCap,
  FolderOpen,
  Settings,
  MessageSquare,
} from 'lucide-react';
import type {
  AuthSession,
  InstructorQuestion,
  Language,
  NewsItem,
  PortalContentPayload,
  PortalSiteInfo,
  ResourceType,
  SecurityAuditEvent,
  SessionResource,
  TimetableSession,
  TrainingTrack,
} from '../types/portal';
import type { Translations } from '../data/translations';
import { requireRole } from '../security/owaspGuards';
import { resolveApiUrl } from '../utils/apiUrl';

interface AdminPanelProps {
  lang: Language;
  t: Translations;
  session: AuthSession | null;
  authToken: string | null;
  portal: PortalContentPayload;
  questions: InstructorQuestion[];
  onPortalUpdated: (next: PortalContentPayload) => void;
  onQuestionsUpdated: (next: InstructorQuestion[]) => void;
}

type AdminTab = 'news' | 'tracks' | 'resources' | 'siteInfo' | 'questions' | 'security';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  lang,
  t,
  session,
  authToken,
  portal,
  questions,
  onPortalUpdated,
  onQuestionsUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('news');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // News CRUD state
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsCategory, setNewsCategory] = useState<'workshops' | 'exams' | 'campus'>('workshops');
  const [newsStatus, setNewsStatus] = useState<'new' | 'upcoming' | 'ongoing'>('new');
  const [newsTitleFr, setNewsTitleFr] = useState('');
  const [newsTitleAr, setNewsTitleAr] = useState('');
  const [newsSummaryFr, setNewsSummaryFr] = useState('');
  const [newsSummaryAr, setNewsSummaryAr] = useState('');
  const [newsDetailsFr, setNewsDetailsFr] = useState('');
  const [newsDetailsAr, setNewsDetailsAr] = useState('');
  const [newsDateFr, setNewsDateFr] = useState('');
  const [newsDateAr, setNewsDateAr] = useState('');
  const [newsRoomFr, setNewsRoomFr] = useState('');
  const [newsRoomAr, setNewsRoomAr] = useState('');
  const [newsInstructor, setNewsInstructor] = useState('');

  // Track CRUD state
  const [editingTrackId, setEditingTrackId] = useState<string | null>(null);
  const [trackCode, setTrackCode] = useState('');
  const [trackTitleFr, setTrackTitleFr] = useState('');
  const [trackTitleAr, setTrackTitleAr] = useState('');
  const [trackSummaryFr, setTrackSummaryFr] = useState('');
  const [trackSummaryAr, setTrackSummaryAr] = useState('');
  const [trackModules, setTrackModules] = useState('12');
  const [trackHours, setTrackHours] = useState('220');
  const [trackScheduleFr, setTrackScheduleFr] = useState('');
  const [trackScheduleAr, setTrackScheduleAr] = useState('');
  const [trackRoomFr, setTrackRoomFr] = useState('');
  const [trackRoomAr, setTrackRoomAr] = useState('');

  // Resource & Timetable form state
  const [resTrackId, setResTrackId] = useState(portal.tracks[0]?.id ?? 'web-dev');
  const [resWeek, setResWeek] = useState('S05');
  const [resType, setResType] = useState<ResourceType>('pdf');
  const [resTitleFr, setResTitleFr] = useState('');
  const [resTitleAr, setResTitleAr] = useState('');
  const [resDescFr, setResDescFr] = useState('');
  const [resDescAr, setResDescAr] = useState('');
  const [resSize, setResSize] = useState('PDF · 1.5 MB');
  const [resSafeUrl, setResSafeUrl] = useState('');

  const [ttTrackId, setTtTrackId] = useState(portal.tracks[0]?.id ?? 'web-dev');
  const [ttDayFr, setTtDayFr] = useState('');
  const [ttDayAr, setTtDayAr] = useState('');
  const [ttTime, setTtTime] = useState('09:00 — 12:30');
  const [ttRoomFr, setTtRoomFr] = useState('');
  const [ttRoomAr, setTtRoomAr] = useState('');
  const [ttTopicFr, setTtTopicFr] = useState('');
  const [ttTopicAr, setTtTopicAr] = useState('');
  const [ttInstructor, setTtInstructor] = useState('');
  const [ttMode, setTtMode] = useState<'in-person' | 'hybrid'>('in-person');

  // Site info state
  const [siteDraft, setSiteDraft] = useState<PortalSiteInfo>(portal.siteInfo);

  // Admin-only Audit Logs
  const [auditLogs, setAuditLogs] = useState<SecurityAuditEvent[]>([]);

  useEffect(() => {
    setSiteDraft(portal.siteInfo);
  }, [portal.siteInfo]);

  const authHeaders = (): Record<string, string> => ({
    'Content-Type': 'application/json',
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
  });

  const loadAuditLogs = async () => {
    if (!authToken) return;
    try {
      const res = await fetch(resolveApiUrl('/api/admin/audit-logs'), {
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.logs ?? []);
      }
    } catch {
      // ignore transient network error
    }
  };

  useEffect(() => {
    if (activeTab === 'security' && requireRole(session, ['admin'])) {
      void loadAuditLogs();
    }
  }, [activeTab, session]);

  // Enforce strict role guard (OWASP A01:2025)
  if (!session || !requireRole(session, ['admin']) || !authToken) {
    return null;
  }

  const notify = (ok: boolean, fr: string, ar: string) => {
    setFeedback({ ok, text: lang === 'ar' ? ar : fr });
  };

  // --- NEWS HANDLERS ---
  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNewsCategory('workshops');
    setNewsStatus('new');
    setNewsTitleFr('');
    setNewsTitleAr('');
    setNewsSummaryFr('');
    setNewsSummaryAr('');
    setNewsDetailsFr('');
    setNewsDetailsAr('');
    setNewsDateFr('');
    setNewsDateAr('');
    setNewsRoomFr('');
    setNewsRoomAr('');
    setNewsInstructor('');
  };

  const startEditNews = (item: NewsItem) => {
    setEditingNewsId(item.id);
    setNewsCategory(item.category);
    setNewsStatus(item.status);
    setNewsTitleFr(item.title.fr);
    setNewsTitleAr(item.title.ar);
    setNewsSummaryFr(item.summary.fr);
    setNewsSummaryAr(item.summary.ar);
    setNewsDetailsFr(item.details.fr);
    setNewsDetailsAr(item.details.ar);
    setNewsDateFr(item.dateLabel.fr);
    setNewsDateAr(item.dateLabel.ar);
    setNewsRoomFr(item.roomOrLocation.fr);
    setNewsRoomAr(item.roomOrLocation.ar);
    setNewsInstructor(item.instructor);
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      category: newsCategory,
      status: newsStatus,
      title: { fr: newsTitleFr, ar: newsTitleAr || newsTitleFr },
      summary: { fr: newsSummaryFr, ar: newsSummaryAr || newsSummaryFr },
      details: { fr: newsDetailsFr || newsSummaryFr, ar: newsDetailsAr || newsSummaryAr || newsSummaryFr },
      dateLabel: { fr: newsDateFr || 'Déc 2026', ar: newsDateAr || newsDateFr || 'دجنبر 2026' },
      roomOrLocation: { fr: newsRoomFr || 'Centre El Fida', ar: newsRoomAr || newsRoomFr || 'مركز الفداء' },
      instructor: newsInstructor || 'Direction El Fida',
    };

    const url = editingNewsId ? `/api/admin/news/${editingNewsId}` : '/api/admin/news';
    const method = editingNewsId ? 'PUT' : 'POST';

    const res = await fetch(resolveApiUrl(url), {
      method,
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      onPortalUpdated({ ...portal, news: data.news });
      resetNewsForm();
      notify(true, 'Actualité enregistrée.', 'تم حفظ الخبر بنجاح.');
    } else {
      notify(false, 'Erreur lors de l’enregistrement.', 'حدث خطأ أثناء الحفظ.');
    }
  };

  const handleDeleteNews = async (id: string) => {
    const res = await fetch(resolveApiUrl(`/api/admin/news/${id}`), {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (res.ok) {
      onPortalUpdated({ ...portal, news: data.news });
      if (editingNewsId === id) resetNewsForm();
      notify(true, 'Actualité supprimée.', 'تم حذف الخبر.');
    }
  };

  // --- TRACK HANDLERS ---
  const resetTrackForm = () => {
    setEditingTrackId(null);
    setTrackCode('');
    setTrackTitleFr('');
    setTrackTitleAr('');
    setTrackSummaryFr('');
    setTrackSummaryAr('');
    setTrackModules('12');
    setTrackHours('220');
    setTrackScheduleFr('');
    setTrackScheduleAr('');
    setTrackRoomFr('');
    setTrackRoomAr('');
  };

  const startEditTrack = (tr: TrainingTrack) => {
    setEditingTrackId(tr.id);
    setTrackCode(tr.code);
    setTrackTitleFr(tr.title.fr);
    setTrackTitleAr(tr.title.ar);
    setTrackSummaryFr(tr.summary.fr);
    setTrackSummaryAr(tr.summary.ar);
    setTrackModules(String(tr.modulesCount));
    setTrackHours(String(tr.hoursCount));
    setTrackScheduleFr(tr.schedule.fr);
    setTrackScheduleAr(tr.schedule.ar);
    setTrackRoomFr(tr.room.fr);
    setTrackRoomAr(tr.room.ar);
  };

  const handleSaveTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      code: trackCode || 'FIL-07',
      modulesCount: Number(trackModules) || 10,
      hoursCount: Number(trackHours) || 180,
      title: { fr: trackTitleFr, ar: trackTitleAr || trackTitleFr },
      summary: { fr: trackSummaryFr, ar: trackSummaryAr || trackSummaryFr },
      schedule: { fr: trackScheduleFr || 'Lun · Mer — 09h00', ar: trackScheduleAr || trackScheduleFr || 'الإثنين · الأربعاء' },
      room: { fr: trackRoomFr || 'Salle A1', ar: trackRoomAr || trackRoomFr || 'القاعة A1' },
    };

    const url = editingTrackId ? `/api/admin/tracks/${editingTrackId}` : '/api/admin/tracks';
    const method = editingTrackId ? 'PUT' : 'POST';

    const res = await fetch(resolveApiUrl(url), {
      method,
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      onPortalUpdated({ ...portal, tracks: data.tracks });
      resetTrackForm();
      notify(true, 'Filière enregistrée.', 'تم حفظ التخصص بنجاح.');
    }
  };

  const handleDeleteTrack = async (id: string) => {
    const res = await fetch(resolveApiUrl(`/api/admin/tracks/${id}`), {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (res.ok) {
      onPortalUpdated({ ...portal, tracks: data.tracks });
      if (editingTrackId === id) resetTrackForm();
      notify(true, 'Filière supprimée.', 'تم حذف التخصص.');
    }
  };

  // --- RESOURCE & TIMETABLE HANDLERS ---
  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(resolveApiUrl('/api/admin/resources'), {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        trackId: resTrackId,
        week: resWeek,
        type: resType,
        title: { fr: resTitleFr, ar: resTitleAr || resTitleFr },
        description: { fr: resDescFr, ar: resDescAr || resDescFr },
        durationOrSize: resSize,
        safeUrl: resSafeUrl.trim() || undefined,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      onPortalUpdated({ ...portal, resources: data.resources });
      setResTitleFr('');
      setResTitleAr('');
      setResDescFr('');
      setResDescAr('');
      setResSafeUrl('');
      notify(true, 'Ressource ajoutée.', 'تمت إضافة المورد بنجاح.');
    } else if (data?.error === 'URL_NOT_ALLOWLISTED') {
      notify(
        false,
        'URL refusée : seuls les domaines HTTPS de confiance (owasp.org, developer.mozilla.org, react.dev, figma.com) sont autorisés.',
        'رابط مرفوض: يُسمح فقط بنطاقات HTTPS المعتمدة.'
      );
    }
  };

  const handleDeleteResource = async (id: string) => {
    const res = await fetch(resolveApiUrl(`/api/admin/resources/${id}`), {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (res.ok) {
      onPortalUpdated({ ...portal, resources: data.resources });
      notify(true, 'Ressource supprimée.', 'تم حذف المورد.');
    }
  };

  const handleAddTimetable = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(resolveApiUrl('/api/admin/timetable'), {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        trackId: ttTrackId,
        dayLabel: { fr: ttDayFr, ar: ttDayAr || ttDayFr },
        timeRange: ttTime,
        room: { fr: ttRoomFr, ar: ttRoomAr || ttRoomFr },
        topic: { fr: ttTopicFr, ar: ttTopicAr || ttTopicFr },
        instructor: ttInstructor,
        mode: ttMode,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      onPortalUpdated({ ...portal, timetable: data.timetable });
      setTtDayFr('');
      setTtDayAr('');
      setTtRoomFr('');
      setTtRoomAr('');
      setTtTopicFr('');
      setTtTopicAr('');
      setTtInstructor('');
      notify(true, 'Séance ajoutée au planning.', 'تمت إضافة الحصة إلى الجدول الزمني.');
    }
  };

  const handleDeleteTimetable = async (id: string) => {
    const res = await fetch(resolveApiUrl(`/api/admin/timetable/${id}`), {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (res.ok) {
      onPortalUpdated({ ...portal, timetable: data.timetable });
      notify(true, 'Séance supprimée.', 'تم حذف الحصة.');
    }
  };

  // --- SITE INFO HANDLER ---
  const handleSaveSiteInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(resolveApiUrl('/api/admin/site-info'), {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(siteDraft),
    });
    const data = await res.json();
    if (res.ok) {
      onPortalUpdated({ ...portal, siteInfo: data.siteInfo });
      notify(true, 'Informations du site mises à jour.', 'تم تحديث معلومات البوابة.');
    }
  };

  // --- QUESTIONS HANDLERS ---
  const handleToggleQuestionStatus = async (q: InstructorQuestion) => {
    const nextStatus = q.status === 'answered' ? 'pending' : 'answered';
    const res = await fetch(resolveApiUrl(`/api/admin/questions/${q.id}`), {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (res.ok) {
      onQuestionsUpdated(data.questions);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    const res = await fetch(resolveApiUrl(`/api/admin/questions/${id}`), {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (res.ok) {
      onQuestionsUpdated(data.questions);
    }
  };

  // --- ADMIN-ONLY SECURITY TEST HANDLERS ---
  const handleRunSecurityTest = async (testType: 'rbac-check' | 'url-allowlist' | 'xss-filter') => {
    const res = await fetch(resolveApiUrl('/api/admin/audit-logs/test-security'), {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ testType }),
    });
    const data = await res.json();
    if (res.ok) {
      setAuditLogs(data.logs ?? []);
      notify(true, 'Test de sécurité exécuté et journalisé.', 'تم تنفيذ اختبار الأمان وتسجيله.');
    }
  };

  const handleClearLogs = async () => {
    const res = await fetch(resolveApiUrl('/api/admin/audit-logs'), {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (res.ok) {
      setAuditLogs(data.logs ?? []);
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'news', label: lang === 'ar' ? 'الأخبار والأنشطة' : 'Actualités & Événements', icon: Newspaper },
    { id: 'tracks', label: lang === 'ar' ? 'التخصصات' : 'Filières', icon: GraduationCap },
    { id: 'resources', label: lang === 'ar' ? 'الموارد والجدول' : 'Ressources & Planning', icon: FolderOpen },
    { id: 'siteInfo', label: lang === 'ar' ? 'معلومات المركز' : 'Infos & Bannière', icon: Settings },
    { id: 'questions', label: lang === 'ar' ? 'أسئلة المتدربين' : 'Questions', icon: MessageSquare },
    { id: 'security', label: lang === 'ar' ? 'الأمان واختبارات OWASP' : 'Sécurité & Tests OWASP', icon: ShieldCheck },
  ];

  return (
    <section
      id="section-admin"
      aria-labelledby="admin-panel-heading"
      className="border-t border-[#1B2775]/15 bg-[#E9E3F5]/45 py-12 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B2775]">
              <ShieldCheck className="h-4 w-4 text-[#9A6B00]" aria-hidden="true" />
              <span>{session.email}</span>
            </span>
            <h2
              id="admin-panel-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-[#1B2775] sm:text-3xl"
            >
              {t.adminPanelTitle}
            </h2>
            <p className="mt-1 text-sm text-[#374151]">{t.adminPanelSubtitle}</p>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
              feedback.ok
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-red-300 bg-red-50 text-red-900'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Admin Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                  active
                    ? 'bg-[#1B2775] text-white'
                    : 'border border-[#1B2775]/15 bg-white text-[#1B2775] hover:bg-[#F3F0FA]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: NEWS & EVENTS CRUD */}
        {activeTab === 'news' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveNews}
              className="space-y-4 rounded-2xl border border-[#1B2775]/15 bg-white p-6 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#1B2775]">
                  {editingNewsId
                    ? lang === 'ar'
                      ? 'تعديل الخبر'
                      : 'Modifier l’événement'
                    : lang === 'ar'
                    ? 'إضافة خبر / نشاط'
                    : 'Ajouter un événement / info'}
                </h3>
                {editingNewsId && (
                  <button
                    type="button"
                    onClick={resetNewsForm}
                    className="text-xs font-semibold text-[#4B5563] hover:underline"
                  >
                    {lang === 'ar' ? 'إلغاء' : 'Annuler'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {lang === 'ar' ? 'الفئة' : 'Catégorie'}
                  </label>
                  <select
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value as 'workshops' | 'exams' | 'campus')}
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                  >
                    <option value="workshops">{t.newsCategories.workshops}</option>
                    <option value="exams">{t.newsCategories.exams}</option>
                    <option value="campus">{t.newsCategories.campus}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    {lang === 'ar' ? 'الحالة' : 'Statut'}
                  </label>
                  <select
                    value={newsStatus}
                    onChange={(e) => setNewsStatus(e.target.value as 'new' | 'upcoming' | 'ongoing')}
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                  >
                    <option value="new">{t.newsStatuses.new}</option>
                    <option value="upcoming">{t.newsStatuses.upcoming}</option>
                    <option value="ongoing">{t.newsStatuses.ongoing}</option>
                  </select>
                </div>
              </div>

              <input
                type="text"
                required
                value={newsTitleFr}
                onChange={(e) => setNewsTitleFr(e.target.value)}
                placeholder="Titre (FR)"
                className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
              />
              <input
                type="text"
                value={newsTitleAr}
                onChange={(e) => setNewsTitleAr(e.target.value)}
                placeholder="العنوان (AR)"
                dir="rtl"
                className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
              />
              <textarea
                rows={2}
                required
                value={newsSummaryFr}
                onChange={(e) => setNewsSummaryFr(e.target.value)}
                placeholder="Résumé court (FR)"
                className="w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] p-3 text-sm"
              />
              <textarea
                rows={2}
                value={newsSummaryAr}
                onChange={(e) => setNewsSummaryAr(e.target.value)}
                placeholder="ملخص قصير (AR)"
                dir="rtl"
                className="w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] p-3 text-sm"
              />
              <textarea
                rows={2}
                value={newsDetailsFr}
                onChange={(e) => setNewsDetailsFr(e.target.value)}
                placeholder="Détails complets (FR)"
                className="w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] p-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newsDateFr}
                  onChange={(e) => setNewsDateFr(e.target.value)}
                  placeholder="Date (FR) ex: 18 Déc 2026"
                  className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                />
                <input
                  type="text"
                  value={newsDateAr}
                  onChange={(e) => setNewsDateAr(e.target.value)}
                  placeholder="التاريخ (AR)"
                  dir="rtl"
                  className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newsRoomFr}
                  onChange={(e) => setNewsRoomFr(e.target.value)}
                  placeholder="Lieu / Salle (FR)"
                  className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                />
                <input
                  type="text"
                  value={newsInstructor}
                  onChange={(e) => setNewsInstructor(e.target.value)}
                  placeholder="Intervenant / Formateur"
                  className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B2775] px-4 py-2 text-xs font-bold text-white hover:bg-[#131C57]"
              >
                {editingNewsId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {editingNewsId
                    ? lang === 'ar'
                      ? 'تحديث الخبر'
                      : 'Mettre à jour'
                    : lang === 'ar'
                    ? 'نشر الخبر'
                    : 'Publier l’actualité'}
                </span>
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {portal.news.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#1B2775]/15 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1B2775]">
                      {t.newsCategories[item.category]} · {item.dateLabel[lang]}
                    </div>
                    <h4 className="truncate text-sm font-bold text-[#111827]">{item.title[lang]}</h4>
                    <p className="truncate text-xs text-[#4B5563]">{item.summary[lang]}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditNews(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1B2775]/20 bg-[#F3F0FA] px-3 py-1.5 text-xs font-bold text-[#1B2775] hover:bg-[#E9E3F5]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'تعديل' : 'Modifier'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteNews(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'حذف' : 'Supprimer'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: TRACKS CRUD */}
        {activeTab === 'tracks' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveTrack}
              className="space-y-3 rounded-2xl border border-[#1B2775]/15 bg-white p-6 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#1B2775]">
                  {editingTrackId
                    ? lang === 'ar'
                      ? 'تعديل التخصص'
                      : 'Modifier la filière'
                    : lang === 'ar'
                    ? 'إضافة تخصص جديد'
                    : 'Ajouter une filière'}
                </h3>
                {editingTrackId && (
                  <button
                    type="button"
                    onClick={resetTrackForm}
                    className="text-xs font-semibold text-[#4B5563] hover:underline"
                  >
                    {lang === 'ar' ? 'إلغاء' : 'Annuler'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder="Code (DEV-01)"
                  className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={trackModules}
                  onChange={(e) => setTrackModules(e.target.value)}
                  placeholder="Modules"
                  className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                />
                <input
                  type="number"
                  min={10}
                  value={trackHours}
                  onChange={(e) => setTrackHours(e.target.value)}
                  placeholder="Heures"
                  className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                />
              </div>

              <input
                type="text"
                required
                value={trackTitleFr}
                onChange={(e) => setTrackTitleFr(e.target.value)}
                placeholder="Intitulé filière (FR)"
                className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
              />
              <input
                type="text"
                value={trackTitleAr}
                onChange={(e) => setTrackTitleAr(e.target.value)}
                placeholder="اسم التخصص (AR)"
                dir="rtl"
                className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
              />
              <textarea
                rows={2}
                required
                value={trackSummaryFr}
                onChange={(e) => setTrackSummaryFr(e.target.value)}
                placeholder="Description programme (FR)"
                className="w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] p-3 text-sm"
              />
              <textarea
                rows={2}
                value={trackSummaryAr}
                onChange={(e) => setTrackSummaryAr(e.target.value)}
                placeholder="وصف البرنامج (AR)"
                dir="rtl"
                className="w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] p-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={trackScheduleFr}
                  onChange={(e) => setTrackScheduleFr(e.target.value)}
                  placeholder="Horaire (FR)"
                  className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                />
                <input
                  type="text"
                  value={trackRoomFr}
                  onChange={(e) => setTrackRoomFr(e.target.value)}
                  placeholder="Salle (FR)"
                  className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B2775] px-4 py-2 text-xs font-bold text-white hover:bg-[#131C57]"
              >
                {editingTrackId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {editingTrackId
                    ? lang === 'ar'
                      ? 'تحديث التخصص'
                      : 'Mettre à jour'
                    : lang === 'ar'
                    ? 'إضافة التخصص'
                    : 'Ajouter la filière'}
                </span>
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {portal.tracks.map((tr) => (
                <div
                  key={tr.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#1B2775]/15 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="font-mono-tabular text-xs font-semibold text-[#1B2775]">
                      {tr.code} · {tr.modulesCount} {t.tracksModulesUnit} · {tr.hoursCount}{' '}
                      {t.tracksHoursUnit}
                    </div>
                    <h4 className="truncate text-sm font-bold text-[#111827]">{tr.title[lang]}</h4>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditTrack(tr)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1B2775]/20 bg-[#F3F0FA] px-3 py-1.5 text-xs font-bold text-[#1B2775] hover:bg-[#E9E3F5]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'تعديل' : 'Modifier'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrack(tr.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'ar' ? 'حذف' : 'Supprimer'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: RESOURCES & TIMETABLE CRUD */}
        {activeTab === 'resources' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Resources Management */}
            <div className="space-y-4 rounded-2xl border border-[#1B2775]/15 bg-white p-6">
              <h3 className="text-base font-bold text-[#1B2775]">
                {lang === 'ar' ? 'إضافة مورد تعليمي' : 'Ajouter une ressource de séance'}
              </h3>
              <form onSubmit={handleAddResource} className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={resTrackId}
                    onChange={(e) => setResTrackId(e.target.value)}
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-2 text-xs"
                  >
                    {portal.tracks.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={resWeek}
                    onChange={(e) => setResWeek(e.target.value)}
                    placeholder="Semaine (S05)"
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                  />
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value as ResourceType)}
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-2 text-xs"
                  >
                    <option value="pdf">PDF</option>
                    <option value="lab">TP / Lab</option>
                    <option value="link">HTTPS Link</option>
                    <option value="assignment">Devoir</option>
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={resTitleFr}
                  onChange={(e) => setResTitleFr(e.target.value)}
                  placeholder="Titre ressource (FR)"
                  className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
                <input
                  type="text"
                  value={resTitleAr}
                  onChange={(e) => setResTitleAr(e.target.value)}
                  placeholder="عنوان المورد (AR)"
                  dir="rtl"
                  className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  value={resDescFr}
                  onChange={(e) => setResDescFr(e.target.value)}
                  placeholder="Description (FR)"
                  className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={resSize}
                    onChange={(e) => setResSize(e.target.value)}
                    placeholder="Taille / Durée"
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                  />
                  <input
                    type="url"
                    value={resSafeUrl}
                    onChange={(e) => setResSafeUrl(e.target.value)}
                    placeholder="URL HTTPS (optionnel)"
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B2775] px-4 py-2 text-xs font-bold text-white hover:bg-[#131C57]"
                >
                  <Plus className="h-4 w-4" />
                  <span>{lang === 'ar' ? 'إضافة المورد' : 'Ajouter la ressource'}</span>
                </button>
              </form>

              <div className="space-y-2 border-t border-[#1B2775]/10 pt-4">
                {portal.resources.map((res: SessionResource) => (
                  <div
                    key={res.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#1B2775]/10 bg-[#F8F9FC] px-3 py-2 text-xs"
                  >
                    <span className="truncate font-semibold text-[#111827]">
                      [{res.week}] {res.title[lang]}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteResource(res.id)}
                      className="shrink-0 font-bold text-red-700 hover:underline"
                    >
                      {lang === 'ar' ? 'حذف' : 'Supprimer'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Timetable Management */}
            <div className="space-y-4 rounded-2xl border border-[#1B2775]/15 bg-white p-6">
              <h3 className="text-base font-bold text-[#1B2775]">
                {lang === 'ar' ? 'إضافة حصة إلى الجدول الزمني' : 'Ajouter une séance au planning'}
              </h3>
              <form onSubmit={handleAddTimetable} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={ttTrackId}
                    onChange={(e) => setTtTrackId(e.target.value)}
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-2 text-xs"
                  >
                    {portal.tracks.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.code}
                      </option>
                    ))}
                  </select>
                  <select
                    value={ttMode}
                    onChange={(e) => setTtMode(e.target.value as 'in-person' | 'hybrid')}
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-2 text-xs"
                  >
                    <option value="in-person">{t.timetableModeInPerson}</option>
                    <option value="hybrid">{t.timetableModeHybrid}</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={ttDayFr}
                    onChange={(e) => setTtDayFr(e.target.value)}
                    placeholder="Jour (FR) ex: Lundi 14 Déc"
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={ttDayAr}
                    onChange={(e) => setTtDayAr(e.target.value)}
                    placeholder="اليوم (AR)"
                    dir="rtl"
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={ttTime}
                    onChange={(e) => setTtTime(e.target.value)}
                    placeholder="Horaire (09:00 — 12:30)"
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={ttRoomFr}
                    onChange={(e) => setTtRoomFr(e.target.value)}
                    placeholder="Salle (FR)"
                    className="min-h-[40px] rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-xs"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={ttTopicFr}
                  onChange={(e) => setTtTopicFr(e.target.value)}
                  placeholder="Sujet de la séance (FR)"
                  className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
                <input
                  type="text"
                  value={ttInstructor}
                  onChange={(e) => setTtInstructor(e.target.value)}
                  placeholder="Formateur"
                  className="min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B2775] px-4 py-2 text-xs font-bold text-white hover:bg-[#131C57]"
                >
                  <Plus className="h-4 w-4" />
                  <span>{lang === 'ar' ? 'إضافة الحصة' : 'Ajouter la séance'}</span>
                </button>
              </form>

              <div className="space-y-2 border-t border-[#1B2775]/10 pt-4">
                {portal.timetable.map((slot: TimetableSession) => (
                  <div
                    key={slot.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#1B2775]/10 bg-[#F8F9FC] px-3 py-2 text-xs"
                  >
                    <span className="truncate font-semibold text-[#111827]">
                      {slot.dayLabel[lang]} · {slot.topic[lang]}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteTimetable(slot.id)}
                      className="shrink-0 font-bold text-red-700 hover:underline"
                    >
                      {lang === 'ar' ? 'حذف' : 'Supprimer'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SITE INFO & BANNER CMS */}
        {activeTab === 'siteInfo' && (
          <form
            onSubmit={handleSaveSiteInfo}
            className="mt-6 space-y-5 rounded-2xl border border-[#1B2775]/15 bg-white p-6"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#1B2775]/10 pb-4">
              <h3 className="text-base font-bold text-[#1B2775]">
                {lang === 'ar'
                  ? 'إعدادات البوابة وشريط الإعلانات'
                  : 'Informations générales & Bannière d’annonce'}
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#1B2775]">
                <input
                  type="checkbox"
                  checked={siteDraft.bannerVisible}
                  onChange={(e) =>
                    setSiteDraft({ ...siteDraft, bannerVisible: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#1B2775]"
                />
                <span>
                  {lang === 'ar' ? 'إظهار شريط الإعلان' : 'Afficher la bannière'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  Bannière (FR)
                </label>
                <input
                  type="text"
                  value={siteDraft.bannerText.fr}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      bannerText: { ...siteDraft.bannerText, fr: e.target.value },
                    })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  شريط الإعلان (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={siteDraft.bannerText.ar}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      bannerText: { ...siteDraft.bannerText, ar: e.target.value },
                    })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  Titre principal Hero (FR)
                </label>
                <input
                  type="text"
                  value={siteDraft.heroTitle.fr}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      heroTitle: { ...siteDraft.heroTitle, fr: e.target.value },
                    })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  العنوان الرئيسي (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={siteDraft.heroTitle.ar}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      heroTitle: { ...siteDraft.heroTitle, ar: e.target.value },
                    })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  Adresse (FR)
                </label>
                <input
                  type="text"
                  value={siteDraft.address.fr}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      address: { ...siteDraft.address, fr: e.target.value },
                    })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  العنوان (AR)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={siteDraft.address.ar}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      address: { ...siteDraft.address, ar: e.target.value },
                    })
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  Téléphone
                </label>
                <input
                  type="text"
                  value={siteDraft.phone}
                  onChange={(e) => setSiteDraft({ ...siteDraft, phone: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  E-mail du centre
                </label>
                <input
                  type="email"
                  value={siteDraft.email}
                  onChange={(e) => setSiteDraft({ ...siteDraft, email: e.target.value })}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-[#1B2775]/20 bg-[#F8F9FC] px-3 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1B2775] px-5 py-2 text-xs font-bold text-white hover:bg-[#131C57]"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>
                {lang === 'ar' ? 'حفظ التغييرات' : 'Enregistrer les informations'}
              </span>
            </button>
          </form>
        )}

        {/* TAB 5: QUESTIONS MANAGEMENT */}
        {activeTab === 'questions' && (
          <div className="mt-6 space-y-3 rounded-2xl border border-[#1B2775]/15 bg-white p-6">
            <h3 className="text-base font-bold text-[#1B2775]">
              {lang === 'ar' ? 'إدارة أسئلة المتدربين' : 'Gestion des questions stagiaires'}
            </h3>
            {questions.length === 0 ? (
              <p className="text-sm text-[#4B5563]">
                {lang === 'ar' ? 'لا توجد أسئلة حالياً.' : 'Aucune question reçue.'}
              </p>
            ) : (
              questions.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#1B2775]/12 bg-[#F8F9FC] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#1B2775]">
                      {q.authorName} · {q.createdAt} ·{' '}
                      {q.status === 'answered'
                        ? lang === 'ar'
                          ? 'تمت الإجابة'
                          : 'Répondue'
                        : lang === 'ar'
                        ? 'قيد الانتظار'
                        : 'En attente'}
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-[#111827]">{q.subject}</h4>
                    <p className="mt-0.5 text-xs text-[#374151]">{q.message}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleQuestionStatus(q)}
                      className="rounded-lg border border-[#1B2775]/20 bg-white px-3 py-1.5 text-xs font-bold text-[#1B2775] hover:bg-[#E9E3F5]"
                    >
                      {q.status === 'answered'
                        ? lang === 'ar'
                          ? 'إرجاع للانتظار'
                          : 'Marquer en attente'
                        : lang === 'ar'
                        ? 'تحديد كمجاب'
                        : 'Marquer répondue'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      {lang === 'ar' ? 'حذف' : 'Supprimer'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 6: ADMIN-ONLY SECURITY TESTING & OWASP AUDIT LOG */}
        {activeTab === 'security' && (
          <div className="mt-6 space-y-6 rounded-2xl border border-[#1B2775]/15 bg-white p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#1B2775]/10 pb-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-[#1B2775]">
                  {lang === 'ar'
                    ? 'اختبارات الأمان وسجل التدقيق (خاص بالإدارة)'
                    : 'Tests de sécurité & Journal d’audit OWASP (Réservé Admin)'}
                </h3>
                <p className="mt-1 text-xs text-[#4B5563]">
                  {lang === 'ar'
                    ? 'محاكاة اختبارات الحماية A01 و A05 ومراقبة أحداث الخادم مباشرة.'
                    : 'Exécutez des vérifications de défense A01/A05 côté serveur et inspectez les journaux.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleRunSecurityTest('rbac-check')}
                  className="rounded-lg bg-[#1B2775] px-3 py-2 text-xs font-bold text-white hover:bg-[#131C57]"
                >
                  {lang === 'ar' ? 'اختبار الصلاحيات A01' : 'Tester RBAC (A01)'}
                </button>
                <button
                  type="button"
                  onClick={() => handleRunSecurityTest('url-allowlist')}
                  className="rounded-lg border border-[#1B2775]/25 bg-[#F3F0FA] px-3 py-2 text-xs font-bold text-[#1B2775] hover:bg-[#E9E3F5]"
                >
                  {lang === 'ar' ? 'اختبار قائمة الروابط' : 'Tester Allowlist URL'}
                </button>
                <button
                  type="button"
                  onClick={() => handleRunSecurityTest('xss-filter')}
                  className="rounded-lg border border-[#1B2775]/25 bg-[#F3F0FA] px-3 py-2 text-xs font-bold text-[#1B2775] hover:bg-[#E9E3F5]"
                >
                  {lang === 'ar' ? 'اختبار تصفية XSS' : 'Tester Filtre XSS (A05)'}
                </button>
                <button
                  type="button"
                  onClick={loadAuditLogs}
                  aria-label="Refresh logs"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#1B2775]/20 px-3 py-2 text-xs font-bold text-[#1B2775] hover:bg-[#F8F9FC]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleClearLogs}
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  {lang === 'ar' ? 'مسح السجل' : 'Réinitialiser'}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {auditLogs.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-xl border border-[#1B2775]/12 bg-[#F8F9FC] p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tabular font-bold text-[#1B2775]">
                      {evt.code} · {evt.owaspRef} · {evt.actorRole}
                    </span>
                    <span
                      className={`font-mono-tabular font-bold ${
                        evt.outcome === 'BLOCKED'
                          ? 'text-red-700'
                          : evt.outcome === 'ALLOWED'
                          ? 'text-[#0F5132]'
                          : 'text-[#1B2775]'
                      }`}
                    >
                      {evt.outcome} · {evt.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-[#374151]">{evt.message[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
