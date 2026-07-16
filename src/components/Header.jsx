import { Dices } from 'lucide-react';
import { useTranslation } from '../utils/i18n';

export default function Header() {
  const { t } = useTranslation();

  return (
    <header className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-sm sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
          <Dices className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-lg font-bold leading-tight text-slate-800 sm:text-xl">{t('header.title')}</h1>
          <p className="text-xs text-slate-400 sm:text-sm">{t('header.subtitle')}</p>
        </div>
      </div>
    </header>
  );
}
