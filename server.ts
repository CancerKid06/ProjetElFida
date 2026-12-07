import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_PORTAL_CONTENT,
  DEFAULT_QUESTIONS,
} from './src/data/defaultContent.ts';
import type {
  AuthSession,
  InstructorQuestion,
  LocalizedText,
  NewsItem,
  PortalContentPayload,
  PortalSiteInfo,
  SecurityAuditEvent,
  SessionResource,
  TimetableSession,
  TrainingTrack,
  UserRole,
} from './src/types/portal.ts';

interface StoredPasswordRecord {
  salt: string;
  hash: string;
}

interface StoredStudentAccount {
  id: string;
  email: string;
  fullName: string;
  trackId: string;
  cohort: string;
  password: StoredPasswordRecord;
  createdAt: string;
}

interface PortalStoreData {
  portal: PortalContentPayload;
  questions: InstructorQuestion[];
  students: StoredStudentAccount[];
  adminAuth: StoredPasswordRecord | null;
  auditLogs: SecurityAuditEvent[];
}

interface TokenPayload {
  userId: string;
  email: string;
  displayName: LocalizedText;
  role: 'student' | 'admin';
  trackId: string;
  cohort: string;
  attendanceRate: number;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  auth?: AuthSession;
  rawToken?: string;
}

const PORT = Number(process.env.PORT || 3000);
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'elfidaadmin01@gmail.com').trim().toLowerCase();
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'portal-store.json');

const ALLOWED_EXTERNAL_HOSTS = new Set<string>([
  'owasp.org',
  'www.owasp.org',
  'developer.mozilla.org',
  'portswigger.net',
  'react.dev',
  'www.figma.com',
]);

const revokedTokens = new Set<string>();
const loginAttemptTracker = new Map<string, { count: number; lockUntil: number }>();

function hashPassword(password: string): StoredPasswordRecord {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPasswordHash(password: string, record: StoredPasswordRecord): boolean {
  const derived = crypto.scryptSync(password, record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvAdminPassword(inputPassword: string, envPassword: string): boolean {
  const a = crypto.createHash('sha256').update(inputPassword).digest();
  const b = crypto.createHash('sha256').update(envPassword).digest();
  return crypto.timingSafeEqual(a, b);
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  if (!token || revokedTokens.has(token)) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (!decoded || typeof decoded.exp !== 'number' || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function sanitizeText(value: unknown, maxLen: number): { text: string; blocked: boolean } {
  if (typeof value !== 'string') {
    return { text: '', blocked: false };
  }
  const sliced = value.slice(0, maxLen);
  const blocked = /<\s*script|javascript:|onerror\s*=|onload\s*=|<[^>]+>/i.test(sliced);
  const clean = sliced
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim();
  return { text: clean, blocked };
}

function validateEmail(email: string): boolean {
  return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email.trim());
}

function validateSafeUrl(rawUrl: string | undefined): { valid: boolean; safeHref?: string } {
  if (!rawUrl || !rawUrl.trim()) {
    return { valid: true };
  }
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') {
      return { valid: false };
    }
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_EXTERNAL_HOSTS.has(host)) {
      return { valid: false };
    }
    return { valid: true, safeHref: parsed.toString() };
  } catch {
    return { valid: false };
  }
}

function makeAuditEvent(
  code: SecurityAuditEvent['code'],
  owaspRef: string,
  actorRole: UserRole,
  outcome: SecurityAuditEvent['outcome'],
  message: LocalizedText
): SecurityAuditEvent {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return {
    id: `srv-${now.getTime()}-${crypto.randomBytes(3).toString('hex')}`,
    timestamp: `${hh}:${mm}:${ss}`,
    code,
    owaspRef,
    actorRole,
    outcome,
    message,
  };
}

function loadStore(): PortalStoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: PortalStoreData = {
      portal: structuredClone(DEFAULT_PORTAL_CONTENT),
      questions: structuredClone(DEFAULT_QUESTIONS),
      students: [],
      adminAuth: null,
      auditLogs: [
        makeAuditEvent('INTEGRITY_VERIFIED', 'A08:2025', 'guest', 'INFO', {
          fr: 'Base de contenu initialisée côté serveur avec validation structurelle.',
          ar: 'تمت تهيئة قاعدة محتوى البوابة على الخادم مع التحقق البنيوي.',
        }),
      ],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as PortalStoreData;
    return parsed;
  } catch {
    const fallback: PortalStoreData = {
      portal: structuredClone(DEFAULT_PORTAL_CONTENT),
      questions: structuredClone(DEFAULT_QUESTIONS),
      students: [],
      adminAuth: null,
      auditLogs: [],
    };
    return fallback;
  }
}

let store: PortalStoreData = loadStore();

function saveStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  // Keep path confined to DATA_DIR (Path Traversal protection)
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function pushAudit(event: SecurityAuditEvent): void {
  store.auditLogs = [event, ...store.auditLogs].slice(0, 60);
  saveStore();
}

function isAdminConfigured(): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  return Boolean((envPass && envPass.length >= 6) || store.adminAuth);
}

function requireAuth(allowedRoles: ReadonlyArray<'student' | 'admin'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });
      return;
    }
    const token = authHeader.slice(7).trim();
    const payload = verifyToken(token);
    if (!payload) {
      res.status(401).json({ error: 'INVALID_OR_EXPIRED_SESSION' });
      return;
    }
    if (!allowedRoles.includes(payload.role)) {
      pushAudit(
        makeAuditEvent('ACCESS_DENIED', 'A01:2025', payload.role, 'BLOCKED', {
          fr: `Accès bloqué à la route protégée (${req.path}) pour le rôle ${payload.role}.`,
          ar: `تم حظر الولوج إلى المسار المحمي (${req.path}) للدور ${payload.role}.`,
        })
      );
      res.status(403).json({ error: 'FORBIDDEN_ROLE' });
      return;
    }
    req.auth = {
      userId: payload.userId,
      email: payload.email,
      displayName: payload.displayName,
      role: payload.role,
      trackId: payload.trackId,
      cohort: payload.cohort,
      attendanceRate: payload.attendanceRate,
      authenticatedAt: new Date().toLocaleTimeString(),
    };
    req.rawToken = token;
    next();
  };
}

function buildLocalized(input: unknown, fallbackFr: string, maxLen = 400): LocalizedText {
  const obj = typeof input === 'object' && input !== null ? (input as Partial<LocalizedText>) : {};
  const fr = sanitizeText(obj.fr ?? fallbackFr, maxLen).text || fallbackFr;
  const ar = sanitizeText(obj.ar ?? fr, maxLen).text || fr;
  return { fr, ar };
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  const allowedCorsOrigins = new Set(
    (process.env.CORS_ORIGIN || '')
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );

  if (allowedCorsOrigins.size > 0) {
    app.use((req: Request, res: Response, next: NextFunction) => {
      const origin = req.headers.origin?.replace(/\/+$/, '');
      if (origin && allowedCorsOrigins.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
      }
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
      next();
    });
  }

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'acad-el-fida-portal' });
  });

  // Public portal payload (read-only, never leaks credentials or audit logs)
  app.get('/api/portal', (_req: Request, res: Response) => {
    res.json(store.portal);
  });

  // Public auth status (only reveals whether admin first-run claim is still open)
  app.get('/api/auth/status', (_req: Request, res: Response) => {
    res.json({
      adminConfigured: isAdminConfigured(),
      adminEmail: ADMIN_EMAIL,
    });
  });

  // One-time Admin Password Claim (locks permanently once claimed or if ADMIN_PASSWORD env is set)
  app.post('/api/auth/claim-admin', (req: Request, res: Response) => {
    if (isAdminConfigured()) {
      res.status(409).json({ error: 'ADMIN_ALREADY_CONFIGURED' });
      return;
    }
    const email = sanitizeText(req.body?.email, 120).text.toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (email !== ADMIN_EMAIL) {
      res.status(403).json({ error: 'INVALID_ADMIN_EMAIL' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'PASSWORD_MIN_LENGTH' });
      return;
    }

    store.adminAuth = hashPassword(password);
    pushAudit(
      makeAuditEvent('ADMIN_CLAIMED', 'A07:2025', 'admin', 'ALLOWED', {
        fr: 'Mot de passe administrateur initialisé et haché (scrypt) côté serveur.',
        ar: 'تم تعيين كلمة مرور الإدارة وتشفيرها على الخادم بنجاح.',
      })
    );

    const payload: TokenPayload = {
      userId: 'ADM-01',
      email: ADMIN_EMAIL,
      displayName: { fr: 'Administrateur El Fida', ar: 'مدير البوابة - الفداء' },
      role: 'admin',
      trackId: 'cybersecurity',
      cohort: 'Direction Académique',
      attendanceRate: 100,
      exp: Date.now() + 8 * 60 * 60 * 1000,
    };
    const token = signToken(payload);
    res.status(201).json({
      token,
      session: {
        userId: payload.userId,
        email: payload.email,
        displayName: payload.displayName,
        role: payload.role,
        trackId: payload.trackId,
        cohort: payload.cohort,
        attendanceRate: payload.attendanceRate,
        authenticatedAt: new Date().toLocaleTimeString(),
      },
    });
  });

  // Student email registration
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const email = sanitizeText(req.body?.email, 120).text.toLowerCase();
    const fullName = sanitizeText(req.body?.fullName, 80).text;
    const trackId = sanitizeText(req.body?.trackId, 40).text || 'web-dev';
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!validateEmail(email) || email === ADMIN_EMAIL) {
      res.status(400).json({ error: 'INVALID_EMAIL' });
      return;
    }
    if (fullName.length < 3) {
      res.status(400).json({ error: 'INVALID_NAME' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'PASSWORD_MIN_LENGTH' });
      return;
    }
    if (store.students.some((s) => s.email === email)) {
      res.status(409).json({ error: 'EMAIL_ALREADY_REGISTERED' });
      return;
    }

    const validTrack = store.portal.tracks.some((tr) => tr.id === trackId)
      ? trackId
      : store.portal.tracks[0]?.id ?? 'web-dev';

    const student: StoredStudentAccount = {
      id: `STG-${new Date().getFullYear()}-${String(store.students.length + 101).padStart(3, '0')}`,
      email,
      fullName,
      trackId: validTrack,
      cohort: 'Cohorte 2026 — El Fida',
      password: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    store.students.push(student);
    pushAudit(
      makeAuditEvent('AUTH_SUCCESS', 'A07:2025', 'student', 'ALLOWED', {
        fr: 'Nouveau compte stagiaire créé avec hachage scrypt côté serveur.',
        ar: 'تم إنشاء حساب متدرب جديد بتشفير كلمة المرور على الخادم.',
      })
    );

    const payload: TokenPayload = {
      userId: student.id,
      email: student.email,
      displayName: { fr: student.fullName, ar: student.fullName },
      role: 'student',
      trackId: student.trackId,
      cohort: student.cohort,
      attendanceRate: 96,
      exp: Date.now() + 8 * 60 * 60 * 1000,
    };

    res.status(201).json({
      token: signToken(payload),
      session: {
        userId: payload.userId,
        email: payload.email,
        displayName: payload.displayName,
        role: payload.role,
        trackId: payload.trackId,
        cohort: payload.cohort,
        attendanceRate: payload.attendanceRate,
        authenticatedAt: new Date().toLocaleTimeString(),
      },
    });
  });

  // Email + Password Login (Admin or Registered Student)
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const email = sanitizeText(req.body?.email, 120).text.toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!validateEmail(email) || password.length < 1) {
      res.status(400).json({ error: 'INVALID_CREDENTIALS_FORMAT' });
      return;
    }

    const rateKey = `${req.ip || 'local'}:${email}`;
    const tracker = loginAttemptTracker.get(rateKey) || { count: 0, lockUntil: 0 };
    if (tracker.lockUntil > Date.now()) {
      const retryAfterSec = Math.ceil((tracker.lockUntil - Date.now()) / 1000);
      res.status(429).json({ error: 'TOO_MANY_ATTEMPTS', retryAfterSec });
      return;
    }

    // Check Admin login
    if (email === ADMIN_EMAIL) {
      if (!isAdminConfigured()) {
        res.status(409).json({ error: 'ADMIN_SETUP_REQUIRED' });
        return;
      }

      const envPass = process.env.ADMIN_PASSWORD?.trim();
      const valid = envPass
        ? verifyEnvAdminPassword(password, envPass)
        : store.adminAuth
        ? verifyPasswordHash(password, store.adminAuth)
        : false;

      if (!valid) {
        tracker.count += 1;
        if (tracker.count >= 3) {
          tracker.lockUntil = Date.now() + 15_000;
          tracker.count = 0;
          loginAttemptTracker.set(rateKey, tracker);
          pushAudit(
            makeAuditEvent('AUTH_LOCKOUT', 'A07:2025', 'guest', 'BLOCKED', {
              fr: 'Blocage temporaire activé après 3 tentatives admin échouées.',
              ar: 'تم تفعيل القفل المؤقت بعد 3 محاولات فاشلة لدخول الإدارة.',
            })
          );
          res.status(429).json({ error: 'TOO_MANY_ATTEMPTS', retryAfterSec: 15 });
          return;
        }
        loginAttemptTracker.set(rateKey, tracker);
        pushAudit(
          makeAuditEvent('AUTH_FAILURE', 'A07:2025', 'guest', 'BLOCKED', {
            fr: 'Tentative de connexion administrateur refusée.',
            ar: 'تم رفض محاولة تسجيل دخول الإدارة.',
          })
        );
        res.status(401).json({ error: 'INVALID_CREDENTIALS' });
        return;
      }

      loginAttemptTracker.delete(rateKey);
      const payload: TokenPayload = {
        userId: 'ADM-01',
        email: ADMIN_EMAIL,
        displayName: { fr: 'Administrateur El Fida', ar: 'مدير البوابة - الفداء' },
        role: 'admin',
        trackId: 'cybersecurity',
        cohort: 'Direction Académique',
        attendanceRate: 100,
        exp: Date.now() + 8 * 60 * 60 * 1000,
      };
      pushAudit(
        makeAuditEvent('AUTH_SUCCESS', 'A07:2025', 'admin', 'ALLOWED', {
          fr: 'Connexion administrateur vérifiée côté serveur.',
          ar: 'تم التحقق من تسجيل دخول الإدارة بنجاح.',
        })
      );
      res.json({
        token: signToken(payload),
        session: {
          userId: payload.userId,
          email: payload.email,
          displayName: payload.displayName,
          role: payload.role,
          trackId: payload.trackId,
          cohort: payload.cohort,
          attendanceRate: payload.attendanceRate,
          authenticatedAt: new Date().toLocaleTimeString(),
        },
      });
      return;
    }

    // Check Student login
    const student = store.students.find((s) => s.email === email);
    if (!student || !verifyPasswordHash(password, student.password)) {
      tracker.count += 1;
      if (tracker.count >= 3) {
        tracker.lockUntil = Date.now() + 15_000;
        tracker.count = 0;
        loginAttemptTracker.set(rateKey, tracker);
        pushAudit(
          makeAuditEvent('AUTH_LOCKOUT', 'A07:2025', 'guest', 'BLOCKED', {
            fr: 'Temporisation de sécurité activée après 3 échecs stagiaire.',
            ar: 'تم تفعيل القفل المؤقت بعد 3 محاولات دخول فاشلة.',
          })
        );
        res.status(429).json({ error: 'TOO_MANY_ATTEMPTS', retryAfterSec: 15 });
        return;
      }
      loginAttemptTracker.set(rateKey, tracker);
      pushAudit(
        makeAuditEvent('AUTH_FAILURE', 'A07:2025', 'guest', 'BLOCKED', {
          fr: 'Tentative de connexion stagiaire refusée.',
          ar: 'تم رفض محاولة دخول متدرب.',
        })
      );
      res.status(401).json({ error: 'INVALID_CREDENTIALS' });
      return;
    }

    loginAttemptTracker.delete(rateKey);
    const payload: TokenPayload = {
      userId: student.id,
      email: student.email,
      displayName: { fr: student.fullName, ar: student.fullName },
      role: 'student',
      trackId: student.trackId,
      cohort: student.cohort,
      attendanceRate: 95,
      exp: Date.now() + 8 * 60 * 60 * 1000,
    };

    pushAudit(
      makeAuditEvent('AUTH_SUCCESS', 'A07:2025', 'student', 'ALLOWED', {
        fr: 'Session stagiaire ouverte avec jeton signé.',
        ar: 'تم فتح جلسة متدرب آمنة.',
      })
    );

    res.json({
      token: signToken(payload),
      session: {
        userId: payload.userId,
        email: payload.email,
        displayName: payload.displayName,
        role: payload.role,
        trackId: payload.trackId,
        cohort: payload.cohort,
        attendanceRate: payload.attendanceRate,
        authenticatedAt: new Date().toLocaleTimeString(),
      },
    });
  });

  app.post('/api/auth/logout', requireAuth(['student', 'admin']), (req: AuthenticatedRequest, res: Response) => {
    if (req.rawToken) {
      revokedTokens.add(req.rawToken);
    }
    pushAudit(
      makeAuditEvent('AUTH_LOGOUT', 'A07:2025', req.auth?.role ?? 'guest', 'INFO', {
        fr: 'Jeton révoqué et session fermée côté serveur.',
        ar: 'تم إبطال الجلسة وإغلاقها على الخادم.',
      })
    );
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth(['student', 'admin']), (req: AuthenticatedRequest, res: Response) => {
    res.json({ session: req.auth });
  });

  // Questions routes (Authenticated Student or Admin)
  app.get('/api/questions', requireAuth(['student', 'admin']), (_req: AuthenticatedRequest, res: Response) => {
    res.json({ questions: store.questions });
  });

  app.post('/api/questions', requireAuth(['student', 'admin']), (req: AuthenticatedRequest, res: Response) => {
    const subj = sanitizeText(req.body?.subject, 100);
    const msg = sanitizeText(req.body?.message, 500);
    const trackId = sanitizeText(req.body?.trackId, 40).text || req.auth!.trackId;

    if (subj.blocked || msg.blocked) {
      pushAudit(
        makeAuditEvent('INVALID_INPUT_BLOCKED', 'A05:2025', req.auth!.role, 'BLOCKED', {
          fr: 'Balises HTML/script neutralisées dans une question soumise.',
          ar: 'تم تحييد وسوم غير آمنة في سؤال مرسل.',
        })
      );
    }

    if (subj.text.length < 4 || msg.text.length < 10) {
      res.status(400).json({ error: 'INVALID_QUESTION_LENGTH' });
      return;
    }

    const created: InstructorQuestion = {
      id: `q-${Date.now()}`,
      authorName: `${req.auth!.displayName.fr} (${req.auth!.userId})`,
      trackId,
      subject: subj.text,
      message: msg.text,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
    };

    store.questions = [created, ...store.questions];
    pushAudit(
      makeAuditEvent('QUESTION_SUBMITTED', 'A05:2025', req.auth!.role, 'ALLOWED', {
        fr: 'Question enregistrée et validée côté serveur.',
        ar: 'تم حفظ السؤال والتحقق منه على الخادم.',
      })
    );
    res.status(201).json({ question: created });
  });

  // ======================== ADMIN CMS & SECURITY ROUTES ========================
  // All /api/admin/* endpoints strictly enforce role === 'admin' (OWASP A01:2025)

  app.post('/api/admin/news', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const body = req.body || {};
    const category = ['workshops', 'exams', 'campus'].includes(body.category)
      ? body.category
      : 'workshops';
    const status = ['new', 'upcoming', 'ongoing'].includes(body.status) ? body.status : 'new';

    const newItem: NewsItem = {
      id: `news-${Date.now()}`,
      category,
      status,
      dateISO: sanitizeText(body.dateISO, 20).text || new Date().toISOString().slice(0, 10),
      dateLabel: buildLocalized(body.dateLabel, 'Déc 2026', 80),
      roomOrLocation: buildLocalized(body.roomOrLocation, 'Préfecture El Fida', 120),
      title: buildLocalized(body.title, 'Nouvel événement', 180),
      summary: buildLocalized(body.summary, 'Détails à venir.', 400),
      details: buildLocalized(body.details, 'Information académique publiée par la direction.', 1200),
      highlights: Array.isArray(body.highlights)
        ? body.highlights.slice(0, 5).map((h: unknown) => buildLocalized(h, '', 200)).filter((h: LocalizedText) => h.fr.length > 0)
        : [],
      instructor: sanitizeText(body.instructor, 100).text || 'Direction El Fida',
      imageUrl: typeof body.imageUrl === 'string' && body.imageUrl.startsWith('/assets/')
        ? body.imageUrl
        : '/assets/aistudio/Screenshot_2026-12-07_at_10-56-53__6__Instagram_f77e0b2e.png',
    };

    store.portal.news = [newItem, ...store.portal.news];
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Actualité ajoutée : ${newItem.title.fr}`,
        ar: `تمت إضافة خبر/نشاط: ${newItem.title.ar}`,
      })
    );
    res.status(201).json({ news: store.portal.news });
  });

  app.put('/api/admin/news/:id', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const idx = store.portal.news.findIndex((n) => n.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'NEWS_NOT_FOUND' });
      return;
    }
    const prev = store.portal.news[idx];
    const body = req.body || {};
    store.portal.news[idx] = {
      ...prev,
      category: ['workshops', 'exams', 'campus'].includes(body.category) ? body.category : prev.category,
      status: ['new', 'upcoming', 'ongoing'].includes(body.status) ? body.status : prev.status,
      dateLabel: body.dateLabel ? buildLocalized(body.dateLabel, prev.dateLabel.fr, 80) : prev.dateLabel,
      roomOrLocation: body.roomOrLocation ? buildLocalized(body.roomOrLocation, prev.roomOrLocation.fr, 120) : prev.roomOrLocation,
      title: body.title ? buildLocalized(body.title, prev.title.fr, 180) : prev.title,
      summary: body.summary ? buildLocalized(body.summary, prev.summary.fr, 400) : prev.summary,
      details: body.details ? buildLocalized(body.details, prev.details.fr, 1200) : prev.details,
      instructor: body.instructor ? sanitizeText(body.instructor, 100).text || prev.instructor : prev.instructor,
    };
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Actualité modifiée : ${store.portal.news[idx].title.fr}`,
        ar: `تم تحديث الخبر: ${store.portal.news[idx].title.ar}`,
      })
    );
    res.json({ news: store.portal.news });
  });

  app.delete('/api/admin/news/:id', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const before = store.portal.news.length;
    store.portal.news = store.portal.news.filter((n) => n.id !== req.params.id);
    if (store.portal.news.length === before) {
      res.status(404).json({ error: 'NEWS_NOT_FOUND' });
      return;
    }
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Actualité supprimée (${req.params.id}).`,
        ar: `تم حذف الخبر (${req.params.id}).`,
      })
    );
    res.json({ news: store.portal.news });
  });

  app.post('/api/admin/tracks', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const body = req.body || {};
    const newTrack: TrainingTrack = {
      id: `track-${Date.now()}`,
      code: sanitizeText(body.code, 16).text.toUpperCase() || 'FIL-01',
      modulesCount: Math.max(1, Math.min(60, Number(body.modulesCount) || 10)),
      hoursCount: Math.max(10, Math.min(1200, Number(body.hoursCount) || 180)),
      schedule: buildLocalized(body.schedule, 'Lun · Mer — 09h00 à 13h00', 100),
      format: buildLocalized(body.format, 'Présentiel & En ligne', 60),
      title: buildLocalized(body.title, 'Nouvelle Filière', 120),
      summary: buildLocalized(body.summary, 'Programme pratique certifiant.', 350),
      outcomes: [
        buildLocalized(body.outcome1, 'Compétences pratiques orientées métier', 160),
      ],
      room: buildLocalized(body.room, 'Salle Polyvalente', 80),
    };
    store.portal.tracks = [...store.portal.tracks, newTrack];
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Filière ajoutée : ${newTrack.title.fr}`,
        ar: `تمت إضافة تخصص جديد: ${newTrack.title.ar}`,
      })
    );
    res.status(201).json({ tracks: store.portal.tracks });
  });

  app.put('/api/admin/tracks/:id', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const idx = store.portal.tracks.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'TRACK_NOT_FOUND' });
      return;
    }
    const prev = store.portal.tracks[idx];
    const body = req.body || {};
    store.portal.tracks[idx] = {
      ...prev,
      code: body.code ? sanitizeText(body.code, 16).text.toUpperCase() || prev.code : prev.code,
      modulesCount: body.modulesCount ? Math.max(1, Math.min(60, Number(body.modulesCount))) : prev.modulesCount,
      hoursCount: body.hoursCount ? Math.max(10, Math.min(1200, Number(body.hoursCount))) : prev.hoursCount,
      title: body.title ? buildLocalized(body.title, prev.title.fr, 120) : prev.title,
      summary: body.summary ? buildLocalized(body.summary, prev.summary.fr, 350) : prev.summary,
      schedule: body.schedule ? buildLocalized(body.schedule, prev.schedule.fr, 100) : prev.schedule,
      room: body.room ? buildLocalized(body.room, prev.room.fr, 80) : prev.room,
      format: body.format ? buildLocalized(body.format, prev.format.fr, 60) : prev.format,
    };
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Filière mise à jour : ${store.portal.tracks[idx].title.fr}`,
        ar: `تم تحديث التخصص: ${store.portal.tracks[idx].title.ar}`,
      })
    );
    res.json({ tracks: store.portal.tracks });
  });

  app.delete('/api/admin/tracks/:id', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const before = store.portal.tracks.length;
    store.portal.tracks = store.portal.tracks.filter((t) => t.id !== req.params.id);
    if (store.portal.tracks.length === before) {
      res.status(404).json({ error: 'TRACK_NOT_FOUND' });
      return;
    }
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Filière supprimée (${req.params.id}).`,
        ar: `تم حذف التخصص (${req.params.id}).`,
      })
    );
    res.json({ tracks: store.portal.tracks });
  });

  app.post('/api/admin/resources', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const body = req.body || {};
    const type = ['pdf', 'lab', 'link', 'assignment'].includes(body.type) ? body.type : 'pdf';
    const rawUrl = typeof body.safeUrl === 'string' ? body.safeUrl.trim() : '';
    if (rawUrl) {
      const check = validateSafeUrl(rawUrl);
      if (!check.valid) {
        pushAudit(
          makeAuditEvent('URL_BLOCKED', 'A01:2025', 'admin', 'BLOCKED', {
            fr: 'Lien externe non autorisé bloqué lors de l’ajout de ressource.',
            ar: 'تم حظر رابط خارجي غير مدرج في القائمة المسموحة.',
          })
        );
        res.status(400).json({ error: 'URL_NOT_ALLOWLISTED' });
        return;
      }
    }

    const resource: SessionResource = {
      id: `res-${Date.now()}`,
      trackId: sanitizeText(body.trackId, 40).text || store.portal.tracks[0]?.id || 'web-dev',
      week: sanitizeText(body.week, 12).text.toUpperCase() || 'S05',
      type,
      title: buildLocalized(body.title, 'Support de séance', 160),
      description: buildLocalized(body.description, 'Document pédagogique.', 400),
      durationOrSize: sanitizeText(body.durationOrSize, 40).text || 'PDF · 1.5 MB',
      safeUrl: rawUrl || undefined,
      codePreview: typeof body.codePreview === 'string' && body.codePreview.trim()
        ? body.codePreview.slice(0, 800)
        : undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    store.portal.resources = [resource, ...store.portal.resources];
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Ressource ajoutée : ${resource.title.fr}`,
        ar: `تمت إضافة مورد جديد: ${resource.title.ar}`,
      })
    );
    res.status(201).json({ resources: store.portal.resources });
  });

  app.delete('/api/admin/resources/:id', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    store.portal.resources = store.portal.resources.filter((r) => r.id !== req.params.id);
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Ressource supprimée (${req.params.id}).`,
        ar: `تم حذف المورد (${req.params.id}).`,
      })
    );
    res.json({ resources: store.portal.resources });
  });

  app.post('/api/admin/timetable', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const body = req.body || {};
    const slot: TimetableSession = {
      id: `tt-${Date.now()}`,
      trackId: sanitizeText(body.trackId, 40).text || store.portal.tracks[0]?.id || 'web-dev',
      dayLabel: buildLocalized(body.dayLabel, 'Lundi 14 Déc', 60),
      timeRange: sanitizeText(body.timeRange, 40).text || '09:00 — 12:30',
      room: buildLocalized(body.room, 'Salle A1', 80),
      instructor: sanitizeText(body.instructor, 80).text || 'Équipe Ibdaa',
      topic: buildLocalized(body.topic, 'Séance pratique', 160),
      mode: body.mode === 'hybrid' ? 'hybrid' : 'in-person',
    };
    store.portal.timetable = [slot, ...store.portal.timetable];
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Séance ajoutée au planning : ${slot.topic.fr}`,
        ar: `تمت إضافة حصة إلى الجدول الزمني: ${slot.topic.ar}`,
      })
    );
    res.status(201).json({ timetable: store.portal.timetable });
  });

  app.delete('/api/admin/timetable/:id', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    store.portal.timetable = store.portal.timetable.filter((s) => s.id !== req.params.id);
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: `Séance supprimée du planning (${req.params.id}).`,
        ar: `تم حذف الحصة من الجدول الزمني (${req.params.id}).`,
      })
    );
    res.json({ timetable: store.portal.timetable });
  });

  app.put('/api/admin/site-info', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const body = req.body || {};
    const prev = store.portal.siteInfo;
    const updated: PortalSiteInfo = {
      bannerVisible: typeof body.bannerVisible === 'boolean' ? body.bannerVisible : prev.bannerVisible,
      bannerText: body.bannerText ? buildLocalized(body.bannerText, prev.bannerText.fr, 300) : prev.bannerText,
      heroEyebrow: body.heroEyebrow ? buildLocalized(body.heroEyebrow, prev.heroEyebrow.fr, 180) : prev.heroEyebrow,
      heroTitle: body.heroTitle ? buildLocalized(body.heroTitle, prev.heroTitle.fr, 180) : prev.heroTitle,
      heroSubtitle: body.heroSubtitle ? buildLocalized(body.heroSubtitle, prev.heroSubtitle.fr, 400) : prev.heroSubtitle,
      address: body.address ? buildLocalized(body.address, prev.address.fr, 200) : prev.address,
      phone: body.phone ? sanitizeText(body.phone, 40).text || prev.phone : prev.phone,
      email: body.email ? sanitizeText(body.email, 100).text || prev.email : prev.email,
      traineesCountLabel: body.traineesCountLabel
        ? buildLocalized(body.traineesCountLabel, prev.traineesCountLabel.fr, 60)
        : prev.traineesCountLabel,
    };
    store.portal.siteInfo = updated;
    pushAudit(
      makeAuditEvent('ADMIN_MUTATION', 'A01:2025', 'admin', 'ALLOWED', {
        fr: 'Informations générales du centre et bannière mises à jour.',
        ar: 'تم تحديث معلومات المركز وإعلان البوابة.',
      })
    );
    res.json({ siteInfo: store.portal.siteInfo });
  });

  app.patch('/api/admin/questions/:id', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const idx = store.questions.findIndex((q) => q.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'QUESTION_NOT_FOUND' });
      return;
    }
    store.questions[idx] = {
      ...store.questions[idx],
      status: req.body?.status === 'answered' ? 'answered' : 'pending',
    };
    saveStore();
    res.json({ questions: store.questions });
  });

  app.delete('/api/admin/questions/:id', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    store.questions = store.questions.filter((q) => q.id !== req.params.id);
    saveStore();
    res.json({ questions: store.questions });
  });

  // Admin-Only Security Testing & Audit Log Routes
  app.get('/api/admin/audit-logs', requireAuth(['admin']), (_req: AuthenticatedRequest, res: Response) => {
    res.json({ logs: store.auditLogs });
  });

  app.post('/api/admin/audit-logs/test-security', requireAuth(['admin']), (req: AuthenticatedRequest, res: Response) => {
    const testType = sanitizeText(req.body?.testType, 40).text;
    if (testType === 'rbac-check') {
      pushAudit(
        makeAuditEvent('ACCESS_DENIED', 'A01:2025', 'student', 'BLOCKED', {
          fr: 'Test Admin : requête non-admin simulée bloquée par le contrôleur RBAC (403).',
          ar: 'اختبار الإدارة: تم حظر محاولة وصول غير مخولة عبر فحص الصلاحيات (403).',
        })
      );
    } else if (testType === 'url-allowlist') {
      const check = validateSafeUrl('http://127.0.0.1:8080/internal');
      pushAudit(
        makeAuditEvent(
          'URL_BLOCKED',
          'A01:2025',
          'admin',
          check.valid ? 'ALLOWED' : 'BLOCKED',
          {
            fr: 'Test Admin : URL interne/non-HTTPS bloquée par la liste blanche SSRF.',
            ar: 'اختبار الإدارة: تم حظر رابط غير مشفر أو محلي عبر القائمة البيضاء.',
          }
        )
      );
    } else {
      const probe = sanitizeText('<script>alert(1)</script>', 100);
      pushAudit(
        makeAuditEvent(
          'INVALID_INPUT_BLOCKED',
          'A05:2025',
          'admin',
          probe.blocked ? 'BLOCKED' : 'INFO',
          {
            fr: 'Test Admin : charge utile XSS neutralisée par le filtre d’entrée.',
            ar: 'اختبار الإدارة: تم تحييد نص برمجي ضار بنجاح.',
          }
        )
      );
    }
    res.json({ logs: store.auditLogs });
  });

  app.delete('/api/admin/audit-logs', requireAuth(['admin']), (_req: AuthenticatedRequest, res: Response) => {
    store.auditLogs = [
      makeAuditEvent('INTEGRITY_VERIFIED', 'A09:2025', 'admin', 'INFO', {
        fr: 'Journal d’audit réinitialisé par l’administrateur.',
        ar: 'تمت إعادة ضبط سجل التدقيق الأمني من طرف الإدارة.',
      }),
    ];
    saveStore();
    res.json({ logs: store.auditLogs });
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API_ROUTE_NOT_FOUND' });
  });

  const httpServer = http.createServer(app);
  const isProdMode =
    process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

  // Mount Vite middlewares in dev, or serve static dist in production
  if (!isProdMode) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use('/ProjetElFida', express.static(distDir));
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Académie El Fida backend + portal listening on http://localhost:${PORT} (mode: ${isProdMode ? 'production' : 'development'})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
