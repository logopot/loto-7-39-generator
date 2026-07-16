import { Lock } from 'lucide-react';
import { formatNumber } from '../utils/lotoHelpers';

function Ball({ value, isLocked, isRolling }) {
  const hasValue = value !== null && value !== undefined;

  let ballStyles = 'border-2 border-dashed border-slate-300 bg-white text-slate-300';
  if (isRolling) {
    ballStyles = 'animate-roll-pulse bg-gradient-to-br from-slate-200 to-slate-300 text-slate-400';
  } else if (isLocked) {
    ballStyles = 'bg-gradient-to-br from-amber-400 to-amber-600 text-white ring-2 ring-amber-300 ring-offset-2';
  } else if (hasValue) {
    ballStyles = 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white ring-2 ring-indigo-300 ring-offset-2';
  }

  return (
    <div
      className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold shadow-md transition-all duration-150 sm:h-16 sm:w-16 sm:text-xl ${ballStyles}`}
    >
      {hasValue ? formatNumber(value) : '--'}
      {isLocked && !isRolling && (
        <Lock className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-white p-0.5 text-amber-600 shadow" />
      )}
    </div>
  );
}

export default function LotoBalls({ numbers, lockedNumbers, isRolling }) {
  const slots = Array.from({ length: 7 }, (_, i) => numbers[i] ?? null);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:gap-4">
      {slots.map((value, index) => (
        <Ball
          key={index}
          value={value}
          isLocked={value !== null && lockedNumbers.has(value)}
          isRolling={isRolling}
        />
      ))}
    </div>
  );
}
