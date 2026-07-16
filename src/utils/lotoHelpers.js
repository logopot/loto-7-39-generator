export const MIN_NUMBER = 1;
export const MAX_NUMBER = 39;
export const TOTAL_NUMBERS = 7;
export const LOW_HIGH_THRESHOLD = 19;

// Fisher-Yates shuffle draw of `count` unique numbers from [MIN_NUMBER, MAX_NUMBER],
// skipping anything in `exclude`.
export function generateUniqueNumbers(count, exclude = []) {
  const excludeSet = new Set(exclude);
  const pool = [];
  for (let n = MIN_NUMBER; n <= MAX_NUMBER; n += 1) {
    if (!excludeSet.has(n)) pool.push(n);
  }

  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, Math.max(0, count));
}

// Builds a full 7-number ticket, keeping any locked numbers and randomly
// filling the remaining slots.
export function generateTicket(lockedNumbers = []) {
  const locked = [...new Set(lockedNumbers)].slice(0, TOTAL_NUMBERS);
  const remainingCount = TOTAL_NUMBERS - locked.length;
  const filled = generateUniqueNumbers(remainingCount, locked);
  return [...locked, ...filled].sort((a, b) => a - b);
}

export function calculateStats(numbers) {
  if (!numbers || numbers.length === 0) {
    return {
      sum: 0,
      evenCount: 0,
      oddCount: 0,
      lowCount: 0,
      highCount: 0,
      min: null,
      max: null,
    };
  }

  const evenCount = numbers.filter((n) => n % 2 === 0).length;
  const lowCount = numbers.filter((n) => n <= LOW_HIGH_THRESHOLD).length;

  return {
    sum: numbers.reduce((total, n) => total + n, 0),
    evenCount,
    oddCount: numbers.length - evenCount,
    lowCount,
    highCount: numbers.length - lowCount,
    min: Math.min(...numbers),
    max: Math.max(...numbers),
  };
}

export function formatNumber(num) {
  return num.toString().padStart(2, '0');
}

export function formatTimestamp(isoString) {
  return new Date(isoString).toLocaleString('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatCurrency(amount) {
  return `${Number(amount).toLocaleString('sr-RS', { maximumFractionDigits: 2 })} RSD`;
}

// Ranks 1-39 by how often each appeared across official draws, descending by
// frequency. Numbers that never appeared are still included with count 0.
export function getRankedFrequency(history) {
  const frequency = new Map();
  for (let n = MIN_NUMBER; n <= MAX_NUMBER; n += 1) frequency.set(n, 0);

  for (const draw of history) {
    for (const n of draw.numbers) {
      frequency.set(n, (frequency.get(n) ?? 0) + 1);
    }
  }

  return [...frequency.entries()]
    .map(([number, count]) => ({ number, count }))
    .sort((a, b) => b.count - a.count || a.number - b.number);
}

// Hot/cold number lists plus averaged distribution stats across a set of
// official historical draws, used to render the frequency panel.
export function getFrequencyStats(history, topCount = 10) {
  const ranked = getRankedFrequency(history);
  const cold = [...ranked].sort((a, b) => a.count - b.count || a.number - b.number);

  const totalDraws = history.length;
  const summary =
    totalDraws === 0
      ? { totalDraws: 0, averageSum: 0, averageEvenCount: 0, averageOddCount: 0 }
      : history.reduce(
          (acc, draw) => {
            const stats = calculateStats(draw.numbers);
            acc.averageSum += stats.sum / totalDraws;
            acc.averageEvenCount += stats.evenCount / totalDraws;
            acc.averageOddCount += stats.oddCount / totalDraws;
            return acc;
          },
          { totalDraws, averageSum: 0, averageEvenCount: 0, averageOddCount: 0 },
        );

  return {
    hot: ranked.slice(0, topCount),
    cold: cold.slice(0, topCount),
    maxCount: ranked[0]?.count ?? 0,
    summary,
  };
}

export const RATING_CATEGORY = {
  PREMIUM: 'premium',
  SOLID: 'solid',
  RISKY: 'risky',
};

// Rule A (max 3): reward sums near the statistical center of a 7-of-39 draw.
function getSumScore(sum) {
  if (sum >= 120 && sum <= 160) return 3;
  if ((sum >= 95 && sum <= 119) || (sum >= 161 && sum <= 185)) return 1;
  return 0;
}

// Rule B (max 3): scores how balanced a 7-number even/odd split is - a 4/3
// split is ideal, 5/2 is acceptable, and 6/1 or 7/0 is an extreme.
function getBalanceScore(countA, countB) {
  const minority = Math.min(countA, countB);
  if (minority === 3) return 3;
  if (minority === 2) return 1;
  return 0;
}

// Rule C (max 2): penalizes runs of consecutive numbers. At most one pair
// (or nothing consecutive at all) is ideal; two pairs or a single triple is
// acceptable; any run of 4+ is bad regardless of anything else.
function getConsecutiveDetails(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b);
  const runs = [];
  let runLength = 1;

  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i] === sorted[i - 1] + 1) {
      runLength += 1;
    } else {
      if (runLength >= 2) runs.push(runLength);
      runLength = 1;
    }
  }
  if (runLength >= 2) runs.push(runLength);

  const maxRunLength = runs.length > 0 ? Math.max(...runs) : 1;
  const pairCount = runs.filter((len) => len === 2).length;
  const tripleCount = runs.filter((len) => len === 3).length;

  let score = 0;
  if (maxRunLength < 4) {
    if (tripleCount === 0 && pairCount <= 1) score = 2;
    else if ((tripleCount === 0 && pairCount === 2) || (tripleCount === 1 && pairCount === 0)) score = 1;
  }

  return { score, maxRunLength };
}

// Rule D (max 2): penalizes numbers clumped on the same last digit
// (e.g. 5, 15, 25). Up to 2 sharing a digit is fine, 3 is acceptable, 4+ is bad.
function getLastDigitDetails(numbers) {
  const counts = new Map();
  for (const n of numbers) {
    const digit = n % 10;
    counts.set(digit, (counts.get(digit) ?? 0) + 1);
  }
  const maxCount = Math.max(...counts.values());

  let score = 2;
  if (maxCount === 3) score = 1;
  else if (maxCount >= 4) score = 0;

  return { score, maxCount };
}

// The golden rule: if this combination overlaps 5+ numbers with any single
// past official draw, it's flagged regardless of how "balanced" it looks -
// exact/near-exact repeats are statistically extremely unlikely in 7/39.
// Returns the most severe match (highest overlap), or null if none qualify.
export function getHistoricalOverlap(numbers, history = []) {
  if (!numbers || numbers.length !== TOTAL_NUMBERS || !history?.length) return null;

  const numberSet = new Set(numbers);
  let best = null;

  for (const draw of history) {
    const overlapCount = draw.numbers.filter((n) => numberSet.has(n)).length;
    if (overlapCount >= 5 && (!best || overlapCount > best.overlapCount)) {
      best = { overlapCount, round: draw.round, date: draw.date };
    }
  }

  return best;
}

// Picks which scored rule is the weakest (largest gap from its max points),
// so the UI can explain *why* a ticket scored the way it did. Ties resolve
// in rule order (sum, parity, consecutive, lastDigit). Returns null if every
// rule is already maxed out.
export function getPrimaryIssue(rating) {
  if (!rating) return null;

  const deficits = [
    { key: 'sum', deficit: 3 - rating.sum.score },
    { key: 'parity', deficit: 3 - rating.parity.score },
    { key: 'consecutive', deficit: 2 - rating.consecutive.score },
    { key: 'lastDigit', deficit: 2 - rating.lastDigit.score },
  ];
  deficits.sort((a, b) => b.deficit - a.deficit);

  return deficits[0].deficit > 0 ? deficits[0].key : null;
}

// Scores a full 7-number ticket (0-10 total) across sum, even/odd balance,
// consecutive runs, and last-digit clumping, then checks it against official
// history for the golden-rule overlap override. Returns null unless all 7
// numbers are set. `history` is the lotoHistory.json array (optional).
export function getTicketRating(numbers, history = []) {
  if (!numbers || numbers.length !== TOTAL_NUMBERS) return null;

  const stats = calculateStats(numbers);
  const sumScore = getSumScore(stats.sum);
  const parityScore = getBalanceScore(stats.evenCount, stats.oddCount);
  const consecutive = getConsecutiveDetails(numbers);
  const lastDigit = getLastDigitDetails(numbers);

  const rawScore = sumScore + parityScore + consecutive.score + lastDigit.score;
  const overlap = getHistoricalOverlap(numbers, history);
  const score = overlap ? Math.min(rawScore, 3) : rawScore;

  let category = RATING_CATEGORY.RISKY;
  if (score >= 7) category = RATING_CATEGORY.PREMIUM;
  else if (score >= 4) category = RATING_CATEGORY.SOLID;

  return {
    score,
    category,
    overlap,
    sum: { score: sumScore, value: stats.sum },
    parity: { score: parityScore, evenCount: stats.evenCount, oddCount: stats.oddCount },
    consecutive: { score: consecutive.score, maxRunLength: consecutive.maxRunLength },
    lastDigit: { score: lastDigit.score, maxCount: lastDigit.maxCount },
  };
}
