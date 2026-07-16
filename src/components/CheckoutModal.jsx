import { useEffect, useState } from 'react';
import { Check, Mail, Rocket, X } from 'lucide-react';
import { useTranslation } from '../utils/i18n';
import { Link } from '../utils/router';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(value) {
  return EMAIL_PATTERN.test(value.trim());
}

export default function CheckoutModal({ isOpen, onClose, plan, onSignupSuccess }) {
  const { t, tList } = useTranslation();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setEmail('');
      setStatus('idle');
      setValidationError('');
    }
  }, [isOpen]);

  if (!isOpen || !plan) return null;

  const [termsPrefix, termsSuffix] = t('legal.termsNote').split('{{privacyLink}}');

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isValidEmail(email)) {
      setValidationError(t('checkout.invalidEmail'));
      return;
    }

    setValidationError('');
    setStatus('submitting');

    try {
      const response = await fetch('/api/register-beta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) throw new Error('registration_failed');

      setStatus('success');
      onSignupSuccess();
    } catch (err) {
      console.error('Beta signup failed:', err);
      setStatus('error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 p-4 backdrop-blur-md transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Rocket className="h-4 w-4" />
            </span>
            <h2 id="checkout-title" className="text-base font-semibold text-slate-800">
              {t('checkout.title')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('checkout.close')}
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {status === 'success' ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
              <Check className="h-6 w-6" />
            </span>
            <p className="text-sm font-semibold text-emerald-700">{t('checkout.successTitle')}</p>
            <p className="text-sm leading-relaxed text-emerald-700/80">{t('checkout.successMessage')}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 w-full rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              {t('checkout.startPlayingButton')}
            </button>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm leading-relaxed text-slate-500">{t('checkout.subtitle')}</p>

            <ul className="mb-5 space-y-2">
              {tList('checkout.benefits').map((benefit) => (
                <li key={benefit} className="flex items-start gap-2 text-sm text-slate-600">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  {benefit}
                </li>
              ))}
            </ul>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label htmlFor="beta-email" className="mb-1.5 block text-xs font-medium text-slate-500">
                  {t('checkout.emailLabel')}
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 transition-colors focus-within:border-indigo-300 focus-within:bg-white">
                  <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    id="beta-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t('checkout.emailPlaceholder')}
                    disabled={status === 'submitting'}
                    className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
                {validationError && <p className="mt-1.5 text-xs text-rose-500">{validationError}</p>}
                {status === 'error' && <p className="mt-1.5 text-xs text-rose-500">{t('checkout.genericError')}</p>}
              </div>

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'submitting' ? t('checkout.submittingButton') : t('checkout.submitButton')}
              </button>
            </form>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-400">
              {termsPrefix}
              <Link
                to="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-indigo-600 hover:decoration-indigo-400"
              >
                {t('legal.privacyLinkText')}
              </Link>
              {termsSuffix}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
