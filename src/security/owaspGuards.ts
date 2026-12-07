import type {
  AuditOutcome,
  AuthSession,
  LocalizedText,
  NewsItem,
  SecurityAuditEvent,
  SessionResource,
  TrainingTrack,
  UserRole,
} from '../types/portal';

const ALLOWED_EXTERNAL_HOSTS = new Set<string>([
  'owasp.org',
  'www.owasp.org',
  'developer.mozilla.org',
  'portswigger.net',
  'react.dev',
  'www.figma.com',
]);

export const PORTAL_PUBLIC_CONFIG = {
  portalRegion: import.meta.env.VITE_ACADEMY_REGION ?? 'el-fida-casablanca',
  maxSearchLength: 80,
  maxQuestionSubjectLength: 100,
  maxQuestionBodyLength: 500,
} as const;

export function requireRole(
  session: AuthSession | null,
  allowedRoles: ReadonlyArray<Exclude<UserRole, 'guest'>>
): boolean {
  if (!session) {
    return false;
  }
  return allowedRoles.includes(session.role);
}

export function validateSafeExternalUrl(rawUrl: string | undefined): {
  valid: boolean;
  safeHref: string | null;
  reason?: string;
} {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { valid: false, safeHref: null, reason: 'EMPTY_URL' };
  }
  const trimmed = rawUrl.trim();
  if (trimmed.length > 512) {
    return { valid: false, safeHref: null, reason: 'URL_TOO_LONG' };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, safeHref: null, reason: 'NON_HTTPS_SCHEME' };
    }
    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname.endsWith('.local') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname === '169.254.169.254'
    ) {
      return { valid: false, safeHref: null, reason: 'PRIVATE_OR_LOOPBACK_HOST' };
    }
    if (!ALLOWED_EXTERNAL_HOSTS.has(hostname)) {
      return { valid: false, safeHref: null, reason: 'HOST_NOT_ALLOWLISTED' };
    }
    return { valid: true, safeHref: parsed.toString() };
  } catch {
    return { valid: false, safeHref: null, reason: 'MALFORMED_URL' };
  }
}

export function sanitizeControlledText(input: string, maxLength: number): {
  value: string;
  hadBlockedPattern: boolean;
} {
  const truncated = input.slice(0, maxLength);
  const blockedPattern = /<\s*script|javascript:|onerror\s*=|onload\s*=|<[^>]+>/gi;
  const hadBlockedPattern = blockedPattern.test(truncated);
  const cleaned = truncated
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trimStart();
  return { value: cleaned, hadBlockedPattern };
}

export function validateEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 120) {
    return false;
  }
  return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(trimmed);
}

function isLocalizedText(val: unknown): val is LocalizedText {
  return (
    typeof val === 'object' &&
    val !== null &&
    typeof (val as LocalizedText).fr === 'string' &&
    typeof (val as LocalizedText).ar === 'string'
  );
}

export function validateNewsItems(items: unknown[]): NewsItem[] {
  return items.filter((item): item is NewsItem => {
    if (typeof item !== 'object' || item === null) return false;
    const candidate = item as NewsItem;
    return (
      typeof candidate.id === 'string' &&
      ['workshops', 'exams', 'campus'].includes(candidate.category) &&
      ['upcoming', 'ongoing', 'new'].includes(candidate.status) &&
      isLocalizedText(candidate.title) &&
      isLocalizedText(candidate.summary) &&
      isLocalizedText(candidate.details)
    );
  });
}

export function validateTracks(items: unknown[]): TrainingTrack[] {
  return items.filter((item): item is TrainingTrack => {
    if (typeof item !== 'object' || item === null) return false;
    const candidate = item as TrainingTrack;
    return (
      typeof candidate.id === 'string' &&
      typeof candidate.modulesCount === 'number' &&
      candidate.modulesCount > 0 &&
      isLocalizedText(candidate.title) &&
      isLocalizedText(candidate.summary)
    );
  });
}

export function validateResources(items: unknown[]): SessionResource[] {
  return items.filter((item): item is SessionResource => {
    if (typeof item !== 'object' || item === null) return false;
    const candidate = item as SessionResource;
    if (
      typeof candidate.id !== 'string' ||
      typeof candidate.week !== 'string' ||
      !['pdf', 'lab', 'link', 'assignment'].includes(candidate.type) ||
      !isLocalizedText(candidate.title)
    ) {
      return false;
    }
    if (candidate.safeUrl) {
      return validateSafeExternalUrl(candidate.safeUrl).valid;
    }
    return true;
  });
}

export function createAuditEvent(
  code: SecurityAuditEvent['code'],
  owaspRef: string,
  actorRole: UserRole,
  outcome: AuditOutcome,
  message: LocalizedText
): SecurityAuditEvent {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return {
    id: `evt-${now.getTime()}-${Math.floor(Math.random() * 10000)}`,
    timestamp: `${hh}:${mm}:${ss}`,
    code,
    owaspRef,
    actorRole,
    outcome,
    message,
  };
}
