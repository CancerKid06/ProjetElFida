import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, HelpCircle, Lock, ShieldAlert, UserPlus, X } from 'lucide-react';
import type { AuthSession, Language, TrainingTrack } from '../types/portal';
import type { Translations } from '../data/translations';
import { validateEmailAddress } from '../security/owaspGuards';
import { resolveApiUrl } from '../utils/apiUrl';

interface LoginCardProps {
  lang: Language;
  t: Translations;
  tracks: TrainingTrack[];
  adminConfigured: boolean;
  adminEmail: string;
  backendOnline?: boolean;
  compact?: boolean;
  onAuthSuccess: (token: string, session: AuthSession) => void;
  onAdminClaimed: () => void;
}

type AuthMode = 'login' | 'register' | 'claim-admin';

export const LoginCard: React.FC<LoginCardProps> = ({
  lang,
  t,
  tracks,
  adminConfigured,
  adminEmail,
  backendOnline = true,
  compact = false,
  onAuthSuccess,
  onAdminClaimed,
}) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [trackId, setTrackId] = useState(tracks[0]?.id ?? 'web-dev');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  const idPrefix = compact ? 'hub-auth' : 'portal-auth';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && forgotModalOpen) {
        setForgotModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [forgotModalOpen]);

  const resetErrors = () => {
    setEmailError(null);
    setPasswordError(null);
    setNameError(null);
    setFormError(null);
  };

  const handleModeSwitch = (nextMode: AuthMode) => {
    resetErrors();
    setPassword('');
    setMode(nextMode);
    if (nextMode === 'claim-admin') {
      setEmail(adminEmail);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetErrors();

    const cleanedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();

    let hasError = false;
    if (!validateEmailAddress(cleanedEmail)) {
      setEmailError(t.loginInvalidEmail);
      hasError = true;
    }
    if (trimmedPassword.length < 6) {
      setPasswordError(t.loginInvalidPassword);
      hasError = true;
    }
    if (mode === 'register' && fullName.trim().length < 3) {
      setNameError(
        lang === 'ar'
          ? 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).'
          : 'Veuillez saisir votre nom complet (min. 3 caractères).'
      );
      hasError = true;
    }
    if (hasError) {
      return;
    }

    // If admin is not yet configured and admin email is entered, guide cleanly to first-run claim
    if (mode === 'login' && !adminConfigured && cleanedEmail === adminEmail.toLowerCase()) {
      setMode('claim-admin');
      setFormError(t.adminClaimDesc);
      return;
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === 'register'
          ? '/api/auth/register'
          : mode === 'claim-admin'
          ? '/api/auth/claim-admin'
          : '/api/auth/login';

      const payload =
        mode === 'register'
          ? { email: cleanedEmail, password: trimmedPassword, fullName: fullName.trim(), trackId }
          : { email: cleanedEmail, password: trimmedPassword };

      const response = await fetch(resolveApiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data?.error === 'ADMIN_SETUP_REQUIRED') {
          setMode('claim-admin');
          setFormError(t.adminClaimDesc);
        } else if (data?.error === 'TOO_MANY_ATTEMPTS') {
          setFormError(
            `${t.loginLockoutMsg} (${data.retryAfterSec ?? 15}s)`
          );
        } else if (data?.error === 'EMAIL_ALREADY_REGISTERED') {
          setEmailError(
            lang === 'ar'
              ? 'هذا البريد الإلكتروني مسجل مسبقاً.'
              : 'Cette adresse e-mail est déjà enregistrée.'
          );
        } else {
          setFormError(t.loginWrongCredentials);
        }
        return;
      }

      setPassword('');
      if (mode === 'claim-admin') {
        onAdminClaimed();
      }
      onAuthSuccess(data.token, data.session);
    } catch {
      setFormError(
        lang === 'ar'
          ? 'تعذر الاتصال بالخادم مؤقتاً.'
          : 'Impossible de joindre le serveur d’authentification.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Clean Mode Switcher: Sign In vs Register Student */}
      <div
        role="tablist"
        aria-label={t.loginHeading}
        className="mb-4 grid grid-cols-2 gap-1.5 rounded-lg border border-[#1B2775]/15 bg-[#F3F0FA] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login' || mode === 'claim-admin'}
          onClick={() => handleModeSwitch('login')}
          className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
            mode === 'login' || mode === 'claim-admin'
              ? 'bg-[#1B2775] text-white'
              : 'text-[#1B2775] hover:bg-white/70'
          }`}
        >
          {t.signInTab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          onClick={() => handleModeSwitch('register')}
          className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
            mode === 'register'
              ? 'bg-[#1B2775] text-white'
              : 'text-[#1B2775] hover:bg-white/70'
          }`}
        >
          {t.registerTab}
        </button>
      </div>

      {!backendOnline && (
        <div
          role="note"
          className="mb-4 rounded-lg border border-[#1B2775]/20 bg-[#F3F0FA] p-3 text-xs text-[#1B2775]"
        >
          <p className="font-bold">
            {lang === 'ar'
              ? 'وضع العرض الثابت (GitHub Pages)'
              : 'Mode Vitrine Statique (GitHub Pages)'}
          </p>
          <p className="mt-1 leading-relaxed text-[#374151]">
            {lang === 'ar'
              ? 'المستجدات والتخصصات متاحة بالكامل. لتفعيل تسجيل الدخول ولوحة الإدارة، شغّل خادم Node.js أو اربط VITE_API_BASE_URL.'
              : 'Les actualités et filières sont consultables librement. Pour activer la connexion et l’administration, lancez le serveur Node.js ou configurez VITE_API_BASE_URL.'}
          </p>
        </div>
      )}

      {mode === 'claim-admin' && (
        <div className="mb-4 rounded-lg border border-[#F2BE22] bg-[#F2BE22]/15 p-3 text-xs text-[#131C57]">
          <p className="font-bold">{t.adminClaimTitle}</p>
          <p className="mt-1 leading-relaxed">{t.adminClaimDesc}</p>
        </div>
      )}

      {formError && mode !== 'claim-admin' && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-900"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <p>{formError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        {mode === 'register' && (
          <>
            <div>
              <label
                htmlFor={`${idPrefix}-fullname`}
                className="block text-xs font-semibold text-[#111827] sm:text-sm"
              >
                {t.registerNameLabel}
              </label>
              <input
                id={`${idPrefix}-fullname`}
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? `${idPrefix}-name-error` : undefined}
                placeholder={t.registerNamePlaceholder}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[#1B2775]/25 bg-[#F8F9FC] px-3.5 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#1B2775] focus:bg-white"
              />
              {nameError && (
                <p
                  id={`${idPrefix}-name-error`}
                  role="alert"
                  className="mt-1 text-xs font-semibold text-red-700"
                >
                  {nameError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-track`}
                className="block text-xs font-semibold text-[#111827] sm:text-sm"
              >
                {t.registerTrackLabel}
              </label>
              <select
                id={`${idPrefix}-track`}
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[#1B2775]/25 bg-[#F8F9FC] px-3 text-sm text-[#111827]"
              >
                {tracks.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tr.title[lang]}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <div>
          <label
            htmlFor={`${idPrefix}-email`}
            className="block text-xs font-semibold text-[#111827] sm:text-sm"
          >
            {t.loginEmailLabel}
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            autoComplete="email"
            value={email}
            readOnly={mode === 'claim-admin'}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? `${idPrefix}-email-error` : undefined}
            placeholder={t.loginEmailPlaceholder}
            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#1B2775]/25 bg-[#F8F9FC] px-3.5 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#1B2775] focus:bg-white read-only:opacity-80"
          />
          {emailError && (
            <p
              id={`${idPrefix}-email-error`}
              role="alert"
              className="mt-1 text-xs font-semibold text-red-700"
            >
              {emailError}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-password`}
              className="block text-xs font-semibold text-[#111827] sm:text-sm"
            >
              {t.loginPasswordLabel}
            </label>
            {mode === 'login' && (
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B2775] hover:underline"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.forgotPassword}</span>
              </button>
            )}
          </div>

          <div className="relative mt-1">
            <input
              id={`${idPrefix}-password`}
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? `${idPrefix}-password-error` : undefined}
              placeholder={t.loginPasswordPlaceholder}
              className="min-h-[42px] w-full rounded-lg border border-[#1B2775]/25 bg-[#F8F9FC] ps-3.5 pe-11 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#1B2775] focus:bg-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? t.hidePassword : t.showPassword}
              className="absolute top-1/2 end-1 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[#4B5563] transition-colors hover:bg-[#E9E3F5] hover:text-[#1B2775]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {passwordError && (
            <p
              id={`${idPrefix}-password-error`}
              role="alert"
              className="mt-1 text-xs font-semibold text-red-700"
            >
              {passwordError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B2775] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#131C57] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mode === 'register' ? (
            <UserPlus className="h-4 w-4 text-[#F2BE22]" aria-hidden="true" />
          ) : (
            <Lock className="h-4 w-4 text-[#F2BE22]" aria-hidden="true" />
          )}
          <span>
            {mode === 'register'
              ? t.registerSubmit
              : mode === 'claim-admin'
              ? t.adminClaimButton
              : t.loginSubmit}
          </span>
        </button>
      </form>

      {forgotModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${idPrefix}-forgot-title`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setForgotModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-[#1B2775]/20 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h3 id={`${idPrefix}-forgot-title`} className="text-lg font-bold text-[#1B2775]">
                {t.forgotPasswordTitle}
              </h3>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                aria-label={t.newsModalClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#1B2775]/15 text-[#1B2775] hover:bg-[#F3F0FA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#374151]">{t.forgotPasswordBody}</p>
            <button
              type="button"
              onClick={() => setForgotModalOpen(false)}
              className="mt-5 w-full rounded-lg bg-[#1B2775] px-4 py-2 text-xs font-bold text-white hover:bg-[#131C57]"
            >
              {t.newsModalClose}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
