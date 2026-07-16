import { MAX_NUMBER, MIN_NUMBER, TOTAL_NUMBERS, formatNumber } from '../utils/lotoHelpers';
import { useTranslation } from '../utils/i18n';

const ALL_NUMBERS = Array.from(
  { length: MAX_NUMBER - MIN_NUMBER + 1 },
  (_, i) => i + MIN_NUMBER,
);

export default function NumberGrid({ currentNumbers, lockedNumbers, onToggleLock, isRolling }) {
  const { t } = useTranslation();

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">{t('grid.title')}</h2>
        <span className="text-xs text-slate-400">
          {t('grid.lockedCount', { locked: lockedNumbers.size, total: TOTAL_NUMBERS })}
        </span>
      </div>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
        {ALL_NUMBERS.map((num) => {
          const isLocked = lockedNumbers.has(num);
          const isActive = currentNumbers.has(num);

          let buttonStyles = 'bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600';
          if (isLocked) {
            buttonStyles = 'bg-amber-500 text-white shadow-sm ring-2 ring-amber-300';
          } else if (isActive) {
            buttonStyles = 'bg-indigo-600 text-white shadow-sm';
          }

          return (
            <button
              key={num}
              type="button"
              disabled={isRolling}
              onClick={() => onToggleLock(num)}
              className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${buttonStyles}`}
            >
              {formatNumber(num)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
