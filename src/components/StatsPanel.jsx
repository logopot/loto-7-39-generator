import { useState } from 'react';
import { ArrowUpDown, Hash, HelpCircle, Scale } from 'lucide-react';
import { calculateStats } from '../utils/lotoHelpers';
import { useTranslation } from '../utils/i18n';

function StatRow({ icon: Icon, label, value, explanation }) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-slate-500">
          <Icon className="h-4 w-4 shrink-0" />
          <span className="truncate text-sm">{label}</span>
          {explanation && (
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-expanded={isOpen}
              aria-label={t('stats.helpAria', { label })}
              title={t('stats.helpTitle')}
              className="shrink-0 text-slate-300 transition-colors hover:text-indigo-500"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <span className="shrink-0 text-sm font-semibold text-slate-800">{value}</span>
      </div>

      {explanation && isOpen && (
        <p className="mt-2.5 rounded-md border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-600">
          {explanation}
        </p>
      )}
    </div>
  );
}

export default function StatsPanel({ numbers }) {
  const { t } = useTranslation();
  const stats = calculateStats(numbers);
  const hasNumbers = numbers.length > 0;
  const emptyValue = t('stats.emptyValue');

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="mb-3 text-sm font-semibold text-slate-700">{t('stats.title')}</h2>
      <div className="space-y-2">
        <StatRow
          icon={Hash}
          label={t('stats.sumLabel')}
          value={hasNumbers ? stats.sum : emptyValue}
          explanation={t('stats.sumExplanation')}
        />
        <StatRow
          icon={Scale}
          label={t('stats.parityLabel')}
          value={hasNumbers ? `${stats.evenCount} / ${stats.oddCount}` : emptyValue}
          explanation={t('stats.parityExplanation')}
        />
        <StatRow
          icon={ArrowUpDown}
          label={t('stats.lowHighLabel')}
          value={hasNumbers ? `${stats.lowCount} / ${stats.highCount}` : emptyValue}
        />
        <StatRow
          icon={Hash}
          label={t('stats.rangeLabel')}
          value={hasNumbers ? `${stats.min} - ${stats.max}` : emptyValue}
        />
      </div>
    </div>
  );
}
