import { AlertTriangle, Bot, Check, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import { RATING_CATEGORY, formatDate, getPrimaryIssue, getTicketRating } from '../utils/lotoHelpers';
import { useTranslation } from '../utils/i18n';

const MAX_SCORE = 10;
const MOCK_SCORE = 7;

const THEME = {
  [RATING_CATEGORY.PREMIUM]: {
    icon: Sparkles,
    badgeKey: 'aiAdvisor.premiumBadge',
    cardClass: 'border-emerald-100 bg-gradient-to-br from-emerald-50/70 via-white to-white',
    badgeClass: 'border-emerald-100 bg-emerald-50 text-emerald-700',
    iconClass: 'text-emerald-500',
  },
  [RATING_CATEGORY.SOLID]: {
    icon: CheckCircle2,
    badgeKey: 'aiAdvisor.solidBadge',
    cardClass: 'border-amber-100 bg-gradient-to-br from-amber-50/70 via-white to-white',
    badgeClass: 'border-amber-100 bg-amber-50 text-amber-700',
    iconClass: 'text-amber-500',
  },
  [RATING_CATEGORY.RISKY]: {
    icon: AlertTriangle,
    badgeKey: 'aiAdvisor.riskyBadge',
    cardClass: 'border-rose-100 bg-gradient-to-br from-rose-50/70 via-white to-white',
    badgeClass: 'border-rose-100 bg-rose-50 text-rose-700',
    iconClass: 'text-rose-500',
  },
};

const BREAKDOWN_ITEMS = [
  { key: 'sum', labelKey: 'aiAdvisor.breakdown.sum', maxScore: 3 },
  { key: 'parity', labelKey: 'aiAdvisor.breakdown.parity', maxScore: 3 },
  { key: 'consecutive', labelKey: 'aiAdvisor.breakdown.consecutive', maxScore: 2 },
  { key: 'lastDigit', labelKey: 'aiAdvisor.breakdown.lastDigit', maxScore: 2 },
];

function getMessage(t, rating) {
  if (rating.category === RATING_CATEGORY.PREMIUM) return t('aiAdvisor.premiumMessage');

  if (rating.category === RATING_CATEGORY.RISKY && rating.overlap) {
    const { overlapCount, round, date } = rating.overlap;
    return t('aiAdvisor.overlapMessage', { count: overlapCount, round, date: formatDate(date) });
  }

  const issue = getPrimaryIssue(rating);

  if (rating.category === RATING_CATEGORY.RISKY) {
    return t(`aiAdvisor.riskyIssues.${issue ?? 'sum'}`);
  }

  return issue
    ? t('aiAdvisor.solidIssueMessage', { issue: t(`aiAdvisor.solidIssues.${issue}`) })
    : t('aiAdvisor.solidGoodMessage');
}

function BreakdownPill({ label, score, maxScore }) {
  const isMaxed = score === maxScore;
  const isZero = score === 0;
  const dotClass = isMaxed ? 'bg-emerald-500' : isZero ? 'bg-rose-400' : 'bg-amber-400';

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-500">
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
      {label} {score}/{maxScore}
    </span>
  );
}

function MockBreakdownPill({ label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-500">
      <Check className="h-3 w-3 shrink-0 text-emerald-500" />
      {label}
    </span>
  );
}

export default function AITicketAdvisor({ numbers, history, userTier, onRegenerate, isRolling }) {
  const { t } = useTranslation();
  const isFree = userTier === 'free';

  if (isFree) {
    // Free tier never calls getTicketRating() - there is no real scoring
    // result anywhere in this render for devtools to expose, only a static
    // teaser template.
    const theme = THEME[RATING_CATEGORY.PREMIUM];
    const Icon = theme.icon;

    return (
      <div className={`rounded-2xl border p-4 shadow-sm transition-all duration-300 sm:p-6 ${theme.cardClass}`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Bot className="h-4 w-4" />
            {t('aiAdvisor.title')}
          </h2>
          <span className="text-xs font-medium text-slate-400">
            {MOCK_SCORE}/{MAX_SCORE} {t('aiAdvisor.scoreSuffix')}
          </span>
        </div>

        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-300 ${theme.badgeClass}`}
        >
          <Icon className={`h-3.5 w-3.5 ${theme.iconClass}`} />
          {t(theme.badgeKey)}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">{t('aiAdvisor.idleMessage')}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {BREAKDOWN_ITEMS.map(({ key, labelKey }) => (
            <MockBreakdownPill key={key} label={t(labelKey)} />
          ))}
        </div>
      </div>
    );
  }

  const rating = getTicketRating(numbers, history);

  if (!rating) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 sm:p-6">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Bot className="h-4 w-4" />
          {t('aiAdvisor.title')}
        </h2>
        <p className="text-sm text-slate-400">{t('aiAdvisor.idleMessage')}</p>
      </div>
    );
  }

  const theme = THEME[rating.category];
  const Icon = theme.icon;

  return (
    <div className={`rounded-2xl border p-4 shadow-sm transition-all duration-300 sm:p-6 ${theme.cardClass}`}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Bot className="h-4 w-4" />
          {t('aiAdvisor.title')}
        </h2>
        <span className="text-xs font-medium text-slate-400">
          {rating.score}/{MAX_SCORE} {t('aiAdvisor.scoreSuffix')}
        </span>
      </div>

      <div
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-300 ${theme.badgeClass}`}
      >
        <Icon className={`h-3.5 w-3.5 ${theme.iconClass}`} />
        {t(theme.badgeKey)}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-600">{getMessage(t, rating)}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {BREAKDOWN_ITEMS.map(({ key, labelKey, maxScore }) => (
          <BreakdownPill key={key} label={t(labelKey)} score={rating[key].score} maxScore={maxScore} />
        ))}
      </div>

      {rating.category === RATING_CATEGORY.RISKY && (
        <button
          type="button"
          onClick={onRegenerate}
          disabled={isRolling}
          className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow-sm transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className="h-4 w-4" />
          {t('aiAdvisor.regenerate')}
        </button>
      )}
    </div>
  );
}
