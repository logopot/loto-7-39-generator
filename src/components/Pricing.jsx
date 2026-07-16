import { useEffect } from 'react';
import { Check, Crown, Sparkles, X } from 'lucide-react';
import { useTranslation } from '../utils/i18n';

const TIER_ORDER = ['free', 'premium', 'pro'];

const TIER_THEME = {
  free: {
    cardClass: 'border-slate-100',
    ctaClass: 'border border-slate-200 bg-white text-slate-500',
    icon: null,
  },
  premium: {
    cardClass: 'border-2 border-indigo-200 shadow-md',
    ctaClass: 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700',
    icon: Sparkles,
    iconClass: 'text-indigo-500',
  },
  pro: {
    cardClass: 'border-slate-100',
    ctaClass: 'bg-slate-800 text-white shadow-sm hover:bg-slate-900',
    icon: Crown,
    iconClass: 'text-amber-500',
  },
};

export default function Pricing({ isOpen, onClose, userTier, onSelectPlan }) {
  const { t, tList } = useTranslation();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 p-4 backdrop-blur-md transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pricing-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-slate-100 bg-white p-6 shadow-xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 id="pricing-title" className="text-lg font-semibold text-slate-800 sm:text-xl">
              {t('pricing.title')}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{t('pricing.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('pricing.close')}
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TIER_ORDER.map((tierId) => {
            const tier = {
              name: t(`pricing.tiers.${tierId}.name`),
              price: t(`pricing.tiers.${tierId}.price`),
              cta: t(`pricing.tiers.${tierId}.cta`),
              badge: tierId === 'premium' ? t('pricing.tiers.premium.badge') : null,
              features: tList(`pricing.tiers.${tierId}.features`),
            };
            const theme = TIER_THEME[tierId];
            const Icon = theme.icon;
            const isCurrent = userTier === tierId;
            const isFree = tierId === 'free';

            return (
              <div
                key={tierId}
                className={`relative flex flex-col rounded-2xl border bg-white p-6 ${theme.cardClass}`}
              >
                {tier.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-700 shadow-sm">
                    {tier.badge}
                  </span>
                )}

                <div className="mb-4 flex items-center gap-2">
                  {Icon && <Icon className={`h-4 w-4 ${theme.iconClass}`} />}
                  <h3 className="text-sm font-semibold text-slate-700">{tier.name}</h3>
                  {isCurrent && (
                    <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                      {t('pricing.currentPlanBadge')}
                    </span>
                  )}
                </div>

                <p className="mb-4">
                  <span className="text-2xl font-bold text-slate-800">{tier.price}</span>
                  {!isFree && <span className="text-sm text-slate-400"> {t('pricing.perMonth')}</span>}
                </p>

                <ul className="mb-6 flex-1 space-y-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-slate-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => onSelectPlan(tierId)}
                  className={`w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${theme.ctaClass}`}
                >
                  {isCurrent ? t('pricing.currentPlanBadge') : tier.cta}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
