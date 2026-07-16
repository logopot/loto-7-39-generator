import { useTranslation } from '../utils/i18n';
import { Link } from '../utils/router';

const LINK_CLASSES =
  'text-xs font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-indigo-600 hover:decoration-indigo-400';

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto w-full border-t border-slate-200/50 bg-slate-100/50">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-sm font-semibold text-slate-600">{t('footer.tagline')}</p>

          <div className="flex items-center gap-4">
            <Link to="/privacy" className={LINK_CLASSES}>
              {t('footer.privacyLink')}
            </Link>
            <Link to="/disclaimer" className={LINK_CLASSES}>
              {t('footer.disclaimerLink')}
            </Link>
          </div>

          <p className="max-w-lg text-xs leading-relaxed text-slate-400">{t('footer.disclaimerNotice')}</p>

          <p className="text-xs text-slate-400">{t('footer.copyright', { year })}</p>
        </div>
      </div>
    </footer>
  );
}
