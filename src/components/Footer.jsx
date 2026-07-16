import { useTranslation } from '../utils/i18n';

export default function Footer({ onOpenDisclaimer }) {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto w-full border-t border-slate-200/50 bg-slate-100/50">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-sm font-semibold text-slate-600">{t('footer.tagline')}</p>

          <button
            type="button"
            onClick={onOpenDisclaimer}
            className="text-xs font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-indigo-600 hover:decoration-indigo-400"
          >
            {t('footer.disclaimerLink')}
          </button>

          <p className="max-w-lg text-xs leading-relaxed text-slate-400">{t('footer.disclaimerNotice')}</p>

          <p className="text-xs text-slate-400">{t('footer.copyright', { year })}</p>
        </div>
      </div>
    </footer>
  );
}
