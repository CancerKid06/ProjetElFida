export type Language = 'fr' | 'ar';

export interface LocalizedText {
  fr: string;
  ar: string;
}

export type UserRole = 'guest' | 'student' | 'admin';

export type TrackId = string;

export type NewsCategory = 'all' | 'workshops' | 'exams' | 'campus';

export type NewsStatus = 'upcoming' | 'ongoing' | 'new';

export interface NewsItem {
  id: string;
  category: Exclude<NewsCategory, 'all'>;
  status: NewsStatus;
  dateISO: string;
  dateLabel: LocalizedText;
  roomOrLocation: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  details: LocalizedText;
  highlights: LocalizedText[];
  instructor: string;
  imageUrl?: string;
}

export interface TrainingTrack {
  id: TrackId;
  code: string;
  modulesCount: number;
  hoursCount: number;
  schedule: LocalizedText;
  format: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  outcomes: LocalizedText[];
  room: LocalizedText;
}

export type ResourceType = 'pdf' | 'lab' | 'link' | 'assignment';

export interface SessionResource {
  id: string;
  trackId: TrackId;
  week: string;
  type: ResourceType;
  title: LocalizedText;
  description: LocalizedText;
  durationOrSize: string;
  safeUrl?: string;
  codePreview?: string;
  updatedAt: string;
}

export interface TimetableSession {
  id: string;
  trackId: TrackId;
  dayLabel: LocalizedText;
  timeRange: string;
  room: LocalizedText;
  instructor: string;
  topic: LocalizedText;
  mode: 'in-person' | 'hybrid';
}

export interface InstructorQuestion {
  id: string;
  authorName: string;
  trackId: TrackId;
  subject: string;
  message: string;
  createdAt: string;
  status: 'pending' | 'answered';
}

export interface PortalSiteInfo {
  bannerVisible: boolean;
  bannerText: LocalizedText;
  heroEyebrow: LocalizedText;
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  address: LocalizedText;
  phone: string;
  email: string;
  traineesCountLabel: LocalizedText;
}

export interface PortalContentPayload {
  news: NewsItem[];
  tracks: TrainingTrack[];
  resources: SessionResource[];
  timetable: TimetableSession[];
  siteInfo: PortalSiteInfo;
}

export interface AuthSession {
  userId: string;
  email: string;
  displayName: LocalizedText;
  role: Exclude<UserRole, 'guest'>;
  trackId: TrackId;
  cohort: string;
  attendanceRate: number;
  authenticatedAt: string;
}

export type AuditOutcome = 'INFO' | 'ALLOWED' | 'BLOCKED';

export interface SecurityAuditEvent {
  id: string;
  timestamp: string;
  code:
    | 'AUTH_SUCCESS'
    | 'AUTH_FAILURE'
    | 'AUTH_LOCKOUT'
    | 'AUTH_LOGOUT'
    | 'ADMIN_CLAIMED'
    | 'ACCESS_DENIED'
    | 'URL_BLOCKED'
    | 'URL_OPENED'
    | 'QUESTION_SUBMITTED'
    | 'ADMIN_MUTATION'
    | 'INVALID_INPUT_BLOCKED'
    | 'INTEGRITY_VERIFIED';
  owaspRef: string;
  actorRole: UserRole;
  outcome: AuditOutcome;
  message: LocalizedText;
}

export type PortalSection = 'home' | 'news' | 'tracks' | 'student' | 'admin';
