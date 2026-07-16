// Pure, environment-agnostic slicing logic shared by the real Cloudflare
// Pages Function (which imports the JSON directly, since Workers has no
// filesystem) and the Vite dev middleware (which reads the JSON via Node
// fs). Keeping this free of any import/fs mechanics means both callers can
// load the raw array however suits their runtime while still sharing the
// one rule that actually matters: how much of it a given tier gets.
export const FREE_PREVIEW_COUNT = 10;
const PREMIUM_TIERS = new Set(['premium', 'pro']);

export function sliceHistoryForTier(history, rawTierHeader) {
  const tier = PREMIUM_TIERS.has(rawTierHeader) ? rawTierHeader : 'free';
  const isPremium = tier !== 'free';

  // history is sorted oldest-first, so the "last 10 draws" (most recent)
  // are the tail of the array - slice(-N), not slice(0, N).
  const draws = isPremium ? history : history.slice(-FREE_PREVIEW_COUNT);

  return {
    draws,
    total: history.length,
    tier,
  };
}
