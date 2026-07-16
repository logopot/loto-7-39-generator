import { History, Trash2 } from 'lucide-react';
import { formatNumber, formatTimestamp } from '../utils/lotoHelpers';
import { useTranslation } from '../utils/i18n';

export default function HistorySidebar({ history, onLoadTicket, onClearHistory }) {
  const { t } = useTranslation();

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <History className="h-4 w-4" />
          {t('ticketHistory.title')}
        </h2>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="text-slate-400 transition-colors hover:text-red-500"
            aria-label={t('ticketHistory.clearAria')}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">{t('ticketHistory.empty')}</p>
      ) : (
        <ul className="scrollbar-thin max-h-80 space-y-2 overflow-y-auto pr-1">
          {history.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                onClick={() => onLoadTicket(entry)}
                className="w-full rounded-lg border border-slate-100 bg-slate-50 p-3 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50"
              >
                <div className="mb-1.5 flex flex-wrap gap-1.5">
                  {entry.numbers.map((num) => (
                    <span
                      key={num}
                      className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-semibold text-white"
                    >
                      {formatNumber(num)}
                    </span>
                  ))}
                </div>
                <span className="text-xs text-slate-400">{formatTimestamp(entry.timestamp)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
