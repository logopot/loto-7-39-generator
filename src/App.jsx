import { useEffect, useRef, useState } from 'react';
import { Lock, RotateCcw, Sparkles } from 'lucide-react';
import Header from './components/Header';
import LotoBalls from './components/LotoBalls';
import NumberGrid from './components/NumberGrid';
import StatsPanel from './components/StatsPanel';
import AITicketAdvisor from './components/AITicketAdvisor';
import HistorySidebar from './components/HistorySidebar';
import DrawHistoryTable from './components/DrawHistoryTable';
import NumberFrequencyPanel from './components/NumberFrequencyPanel';
import Footer from './components/Footer';
import DisclaimerModal from './components/DisclaimerModal';
import Pricing from './components/Pricing';
import CheckoutModal from './components/CheckoutModal';
import { TOTAL_NUMBERS, generateTicket, generateUniqueNumbers } from './utils/lotoHelpers';
import { useTranslation } from './utils/i18n';
import { useOfficialHistory } from './hooks/useOfficialHistory';

const ROLL_DURATION_MS = 1200;
const ROLL_TICK_MS = 80;
const MAX_HISTORY_ENTRIES = 20;
const USER_TIER_STORAGE_KEY = 'userTier';
const VALID_TIERS = new Set(['free', 'premium', 'pro']);

function readStoredUserTier() {
  if (typeof window === 'undefined') return 'free';
  const stored = window.localStorage.getItem(USER_TIER_STORAGE_KEY);
  return VALID_TIERS.has(stored) ? stored : 'free';
}

function App() {
  const { t } = useTranslation();
  const [numbers, setNumbers] = useState([]);
  const [lockedNumbers, setLockedNumbers] = useState(new Set());
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState([]);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);
  const [userTier, setUserTier] = useState(readStoredUserTier);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const rollIntervalRef = useRef(null);

  const isFreeTier = userTier === 'free';
  const {
    draws: officialDrawHistory,
    total: officialDrawTotal,
    isLoading: isHistoryLoading,
  } = useOfficialHistory(userTier);

  useEffect(() => {
    window.localStorage.setItem(USER_TIER_STORAGE_KEY, userTier);
  }, [userTier]);

  const handleSelectPlan = (tierId) => {
    if (tierId === 'free') return;
    setIsPricingOpen(false);
    setCheckoutPlan({
      id: tierId,
      name: t(`pricing.tiers.${tierId}.name`),
      price: t(`pricing.tiers.${tierId}.price`),
    });
  };

  // The Early Bird Beta grants full Premium access on a successful signup -
  // there's no separate paid "Pro" tier yet, everyone who joins the beta
  // gets the same unlocked experience regardless of which pricing card
  // they clicked through from.
  const handleBetaSignupSuccess = () => {
    setUserTier('premium');
  };

  useEffect(() => () => clearInterval(rollIntervalRef.current), []);

  const handleToggleLock = (num) => {
    if (isRolling) return;

    setLockedNumbers((prevLocked) => {
      const willLock = !prevLocked.has(num);
      if (willLock && prevLocked.size >= TOTAL_NUMBERS) {
        return prevLocked;
      }

      const nextLocked = new Set(prevLocked);

      if (willLock) {
        nextLocked.add(num);
        setNumbers((prevNumbers) => {
          if (prevNumbers.includes(num)) return prevNumbers;
          if (prevNumbers.length < TOTAL_NUMBERS) {
            return [...prevNumbers, num].sort((a, b) => a - b);
          }
          const replaceIndex = prevNumbers.findIndex((n) => !prevLocked.has(n));
          if (replaceIndex === -1) return prevNumbers;
          const updated = [...prevNumbers];
          updated[replaceIndex] = num;
          return updated.sort((a, b) => a - b);
        });
      } else {
        nextLocked.delete(num);
      }

      return nextLocked;
    });
  };

  const handleGenerate = () => {
    if (isRolling) return;
    setIsRolling(true);

    const lockedArray = [...lockedNumbers];
    const startTime = Date.now();

    rollIntervalRef.current = setInterval(() => {
      const filler = generateUniqueNumbers(TOTAL_NUMBERS - lockedArray.length, lockedArray);
      setNumbers([...lockedArray, ...filler].sort((a, b) => a - b));

      if (Date.now() - startTime >= ROLL_DURATION_MS) {
        clearInterval(rollIntervalRef.current);
        const finalTicket = generateTicket(lockedArray);
        setNumbers(finalTicket);
        setIsRolling(false);
        setHistory((prevHistory) =>
          [
            { id: Date.now(), numbers: finalTicket, timestamp: new Date().toISOString() },
            ...prevHistory,
          ].slice(0, MAX_HISTORY_ENTRIES),
        );
      }
    }, ROLL_TICK_MS);
  };

  const handleReset = () => {
    if (isRolling) return;
    setNumbers([]);
    setLockedNumbers(new Set());
  };

  const handleLoadTicket = (entry) => {
    if (isRolling) return;
    setNumbers(entry.numbers);
    setLockedNumbers(new Set());
  };

  const handleClearHistory = () => setHistory([]);

  const currentNumbersSet = new Set(numbers);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 antialiased">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-6">
        <Header />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="flex flex-col gap-6 lg:col-span-8">
            <LotoBalls numbers={numbers} lockedNumbers={lockedNumbers} isRolling={isRolling} />

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isRolling}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {isRolling ? t('actions.generating') : t('actions.generate')}
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={isRolling}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RotateCcw className="h-4 w-4" />
                {t('actions.reset')}
              </button>
            </div>

            <NumberGrid
              currentNumbers={currentNumbersSet}
              lockedNumbers={lockedNumbers}
              onToggleLock={handleToggleLock}
              isRolling={isRolling}
            />

            <DrawHistoryTable
              draws={officialDrawHistory}
              totalDraws={officialDrawTotal}
              userTier={userTier}
              onUpgradeClick={() => setIsPricingOpen(true)}
              isLoading={isHistoryLoading}
            />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <StatsPanel numbers={numbers} />

            <div className="relative">
              <div
                className={`transition-all duration-300 ${isFreeTier ? 'pointer-events-none select-none blur-sm' : ''}`}
              >
                <AITicketAdvisor
                  numbers={numbers}
                  history={officialDrawHistory}
                  userTier={userTier}
                  onRegenerate={handleGenerate}
                  isRolling={isRolling}
                />
              </div>
              {isFreeTier && (
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <button
                    type="button"
                    onClick={() => setIsPricingOpen(true)}
                    className="flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 shadow-lg backdrop-blur-md transition-colors hover:bg-white/90"
                  >
                    <Lock className="h-4 w-4 text-indigo-500" />
                    {t('paywall.unlockCta')}
                  </button>
                </div>
              )}
            </div>

            <HistorySidebar
              history={history}
              onLoadTicket={handleLoadTicket}
              onClearHistory={handleClearHistory}
            />

            <div className="relative">
              <div
                className={`transition-all duration-300 ${isFreeTier ? 'pointer-events-none select-none blur-sm' : ''}`}
              >
                <NumberFrequencyPanel
                  history={officialDrawHistory}
                  userTier={userTier}
                  isLoading={isHistoryLoading}
                />
              </div>
              {isFreeTier && (
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <button
                    type="button"
                    onClick={() => setIsPricingOpen(true)}
                    className="flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 shadow-lg backdrop-blur-md transition-colors hover:bg-white/90"
                  >
                    <Lock className="h-4 w-4 text-indigo-500" />
                    {t('paywall.unlockCta')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer onOpenDisclaimer={() => setIsDisclaimerOpen(true)} />
      <DisclaimerModal isOpen={isDisclaimerOpen} onClose={() => setIsDisclaimerOpen(false)} />
      <Pricing
        isOpen={isPricingOpen}
        onClose={() => setIsPricingOpen(false)}
        userTier={userTier}
        onSelectPlan={handleSelectPlan}
      />
      <CheckoutModal
        isOpen={Boolean(checkoutPlan)}
        onClose={() => setCheckoutPlan(null)}
        plan={checkoutPlan}
        onSignupSuccess={handleBetaSignupSuccess}
      />
    </div>
  );
}

export default App;
