import { useState } from 'react';
import { ChevronDown, ChevronUp, Lock, ScrollText, Ticket, Trophy } from 'lucide-react';
import { formatCurrency, formatDate, formatNumber } from '../utils/lotoHelpers';
import { useTranslation } from '../utils/i18n';

// Serbian genitive declension for "pogodak" (hit): numbers 3-4 take the
// singular genitive "pogotka", 5+ take the plural genitive "pogodaka".
function hitsLabel(t, hits) {
  return hits >= 5
    ? t('officialDraws.hitsLabelPlural', { count: hits })
    : t('officialDraws.hitsLabelSingular', { count: hits });
}

function PrizeTable({ prizes, jackpotWon, jackpotHits, jackpotNotWonKey }) {
  const { t } = useTranslation();

  if (!prizes || prizes.length === 0) {
    return <p className="text-sm text-slate-400">{t('officialDraws.prizeStructureUnavailable')}</p>;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-100">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
            <th className="px-3 py-2 font-medium">{t('officialDraws.table.hits')}</th>
            <th className="px-3 py-2 font-medium">{t('officialDraws.table.winners')}</th>
            <th className="px-3 py-2 font-medium">{t('officialDraws.table.amount')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {prizes.map((prize) => {
            const isJackpotRow = prize.hits === jackpotHits;
            const rowClass = isJackpotRow && jackpotWon ? 'bg-amber-50/70' : '';

            return (
              <tr key={prize.hits} className={rowClass}>
                <td className="px-3 py-2 font-semibold text-slate-700">{hitsLabel(t, prize.hits)}</td>
                <td className="px-3 py-2 text-slate-600">{prize.winners.toLocaleString('sr-RS')}</td>
                <td className="px-3 py-2 text-slate-600">
                  {isJackpotRow && !jackpotWon ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                      {t(jackpotNotWonKey)}
                    </span>
                  ) : (
                    formatCurrency(prize.amount)
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function PrizeTabs({ draw }) {
  const [activeTab, setActiveTab] = useState('loto');
  const { t } = useTranslation();

  return (
    <div>
      <div className="mb-3 flex gap-1 rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('loto')}
          className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
            activeTab === 'loto'
              ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {t('officialDraws.tabs.loto')}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('joker')}
          className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
            activeTab === 'joker'
              ? 'bg-white text-amber-600 shadow-sm ring-1 ring-amber-100'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {t('officialDraws.tabs.joker')}
        </button>
      </div>

      {activeTab === 'loto' ? (
        <PrizeTable
          prizes={draw.lotoPrizes}
          jackpotWon={draw.jackpotWon}
          jackpotHits={7}
          jackpotNotWonKey="officialDraws.jackpotNotWon"
        />
      ) : (
        <PrizeTable
          prizes={draw.jokerPrizes}
          jackpotWon={draw.jokerJackpotWon}
          jackpotHits={6}
          jackpotNotWonKey="officialDraws.jokerJackpotNotWon"
        />
      )}
    </div>
  );
}

function DrawRow({ draw }) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <li className="rounded-lg border border-slate-100 bg-slate-50 p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-indigo-600 px-2 py-1 text-xs font-semibold text-white">
            {t('officialDraws.roundBadge', { round: draw.round })}
          </span>
          <span className="text-xs text-slate-400">{formatDate(draw.date)}</span>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="flex items-center justify-center gap-1 self-start rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-500 shadow-sm transition-colors hover:bg-slate-100 sm:self-auto"
        >
          {t('officialDraws.detailsToggle')}
          {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      <div className="mt-2.5 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {draw.numbers.map((num) => (
            <span
              key={num}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200"
            >
              {formatNumber(num)}
            </span>
          ))}
        </div>

        {draw.lotoPlusNumbers?.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pl-0.5">
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-500">
              {t('officialDraws.plusLabel')}
            </span>
            {draw.lotoPlusNumbers.map((num) => (
              <span
                key={num}
                className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-100"
              >
                {formatNumber(num)}
              </span>
            ))}
          </div>
        )}

        {draw.joker && (
          <div className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-amber-300 bg-amber-50 px-2 py-1 text-xs font-semibold tracking-widest text-amber-700">
            <Ticket className="h-3.5 w-3.5" />
            {t('officialDraws.jokerLabel', { number: draw.joker })}
          </div>
        )}
      </div>

      {isOpen && (
        <div className="mt-3 border-t border-slate-200 pt-3">
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Trophy className="h-3.5 w-3.5" />
            {t('officialDraws.prizeStructureTitle')}
          </h3>
          <PrizeTabs draw={draw} />
        </div>
      )}
    </li>
  );
}

function UpsellBanner({ onUpgradeClick }) {
  const { t } = useTranslation();

  return (
    <div className="relative mt-3">
      <div aria-hidden="true" className="pointer-events-none select-none space-y-2 opacity-60 blur-[2px]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[72px] rounded-lg border border-slate-100 bg-slate-50" />
        ))}
      </div>
      <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-white via-white/95 to-transparent pb-2 pt-8">
        <div className="flex max-w-xs flex-col items-center gap-2 rounded-2xl border border-white/60 bg-white/80 px-5 py-4 text-center shadow-lg backdrop-blur-md">
          <Lock className="h-4 w-4 text-indigo-500" />
          <p className="text-xs font-medium text-slate-600">{t('officialDraws.upsellMessage')}</p>
          <button
            type="button"
            onClick={onUpgradeClick}
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            {t('officialDraws.upsellCta')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DrawHistoryTable({ draws, totalDraws = draws.length, userTier, onUpgradeClick, isLoading }) {
  const { t } = useTranslation();
  const sortedDraws = [...draws].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const [emptyPrefix, emptySuffix] = t('officialDraws.empty').split('{{command}}');
  const showUpsell = userTier === 'free' && totalDraws > sortedDraws.length;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <ScrollText className="h-4 w-4" />
          {t('officialDraws.title')}
        </h2>
        <span className="text-xs text-slate-400">{t('officialDraws.roundCount', { count: sortedDraws.length })}</span>
      </div>

      {isLoading ? (
        <p className="py-6 text-center text-sm text-slate-400">{t('officialDraws.loading')}</p>
      ) : sortedDraws.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          {emptyPrefix}
          <code className="rounded bg-slate-100 px-1 py-0.5">npm run scrape</code>
          {emptySuffix}
        </p>
      ) : (
        <>
          <ul className="h-auto max-h-[420px] space-y-4 overflow-y-auto pr-2 lg:h-[580px] lg:max-h-[580px]">
            {sortedDraws.map((draw) => (
              <DrawRow key={draw.date} draw={draw} />
            ))}
          </ul>
          {showUpsell && <UpsellBanner onUpgradeClick={onUpgradeClick} />}
        </>
      )}
    </div>
  );
}
