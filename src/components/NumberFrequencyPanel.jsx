import { useState } from 'react';
import { Flame, HelpCircle, Snowflake } from 'lucide-react';
import { formatNumber, getFrequencyStats } from '../utils/lotoHelpers';
import { useTranslation } from '../utils/i18n';

// Static decoy widths for the free-tier mock chart - not derived from any
// real draw data, so there is nothing sensitive to reveal by disabling the
// blur/overlay CSS in devtools. Two slightly different sets keep the hot
// and cold panels from looking identical.
const MOCK_HOT_WIDTHS = [82, 71, 65, 58, 50, 44, 37, 30];
const MOCK_COLD_WIDTHS = [78, 68, 60, 53, 46, 40, 33, 26];

function FrequencyRow({ number, count, maxCount, accent }) {
  const width = maxCount > 0 ? Math.max((count / maxCount) * 100, 4) : 0;
  const barColor = accent === 'hot' ? 'bg-amber-500' : 'bg-indigo-400';
  const badgeColor = accent === 'hot' ? 'bg-amber-500 text-white' : 'bg-indigo-100 text-indigo-700';

  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${badgeColor}`}
      >
        {formatNumber(number)}
      </span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${width}%` }} />
      </div>
      <span className="w-9 shrink-0 text-right text-xs font-medium text-slate-500">{count}x</span>
    </div>
  );
}

function MockFrequencyRow({ width, accent }) {
  const barColor = accent === 'hot' ? 'bg-amber-500' : 'bg-indigo-400';
  const badgeColor = accent === 'hot' ? 'bg-amber-500 text-white' : 'bg-indigo-100 text-indigo-700';

  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${badgeColor}`}
      >
        --
      </span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${width}%` }} />
      </div>
      <span className="w-9 shrink-0 text-right text-xs font-medium text-slate-500">--</span>
    </div>
  );
}

function FrequencySection({ icon: Icon, title, titleColor, explanation, entries, maxCount, accent, mockWidths }) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();
  const isMock = Boolean(mockWidths);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${titleColor}`}>
          <Icon className="h-3.5 w-3.5" />
          {title}
        </h3>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={t('globalStats.helpAria', { title })}
          title={t('globalStats.helpTitle')}
          className="shrink-0 text-slate-300 transition-colors hover:text-indigo-500"
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>
      </div>

      {isOpen && (
        <p className="mb-3 rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
          {explanation}
        </p>
      )}

      <div className="space-y-1.5">
        {isMock
          ? mockWidths.map((width, i) => <MockFrequencyRow key={i} width={width} accent={accent} />)
          : entries.map((entry) => <FrequencyRow key={entry.number} {...entry} maxCount={maxCount} accent={accent} />)}
      </div>
    </div>
  );
}

export default function NumberFrequencyPanel({ history, userTier, isLoading }) {
  const { t } = useTranslation();
  const isFree = userTier === 'free';

  if (isFree) {
    // Free tier never triggers getFrequencyStats() at all - there is no real
    // computed statistic anywhere in this render for devtools to expose.
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">{t('globalStats.title')}</h2>

        <div className="mb-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center">
          <div>
            <p className="text-sm font-semibold text-slate-800">--</p>
            <p className="text-[11px] text-slate-400">{t('globalStats.roundsLabel')}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">--</p>
            <p className="text-[11px] text-slate-400">{t('globalStats.averageSumLabel')}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">-- / --</p>
            <p className="text-[11px] text-slate-400">{t('globalStats.parityLabel')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FrequencySection
            icon={Flame}
            title={t('globalStats.hotTitle')}
            titleColor="text-amber-600"
            explanation={t('globalStats.hotExplanation')}
            accent="hot"
            mockWidths={MOCK_HOT_WIDTHS}
          />

          <FrequencySection
            icon={Snowflake}
            title={t('globalStats.coldTitle')}
            titleColor="text-indigo-500"
            explanation={t('globalStats.coldExplanation')}
            accent="cold"
            mockWidths={MOCK_COLD_WIDTHS}
          />
        </div>
      </div>
    );
  }

  const hasHistory = history.length > 0;
  const { hot, cold, maxCount, summary } = getFrequencyStats(history, 8);
  const [emptyPrefix, emptySuffix] = t('globalStats.empty').split('{{command}}');

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="mb-3 text-sm font-semibold text-slate-700">{t('globalStats.title')}</h2>

      {isLoading ? (
        <p className="py-6 text-center text-sm text-slate-400">{t('globalStats.loading')}</p>
      ) : !hasHistory ? (
        <p className="py-6 text-center text-sm text-slate-400">
          {emptyPrefix}
          <code className="rounded bg-slate-100 px-1 py-0.5">npm run scrape</code>
          {emptySuffix}
        </p>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center">
            <div>
              <p className="text-sm font-semibold text-slate-800">{summary.totalDraws}</p>
              <p className="text-[11px] text-slate-400">{t('globalStats.roundsLabel')}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{summary.averageSum.toFixed(1)}</p>
              <p className="text-[11px] text-slate-400">{t('globalStats.averageSumLabel')}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">
                {summary.averageEvenCount.toFixed(1)} / {summary.averageOddCount.toFixed(1)}
              </p>
              <p className="text-[11px] text-slate-400">{t('globalStats.parityLabel')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <FrequencySection
              icon={Flame}
              title={t('globalStats.hotTitle')}
              titleColor="text-amber-600"
              explanation={t('globalStats.hotExplanation')}
              entries={hot}
              maxCount={maxCount}
              accent="hot"
            />

            <FrequencySection
              icon={Snowflake}
              title={t('globalStats.coldTitle')}
              titleColor="text-indigo-500"
              explanation={t('globalStats.coldExplanation')}
              entries={cold}
              maxCount={maxCount}
              accent="cold"
            />
          </div>
        </>
      )}
    </div>
  );
}
