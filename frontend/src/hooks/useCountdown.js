import { useState, useEffect } from 'react';
import { computeTimeLeft } from '@/data/hackathonData';

/**
 * Live countdown hook driven strictly by an API-provided ISO timestamp.
 * Returns null when targetIso is missing or invalid.
 */
export function useCountdown(targetIso) {
  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(targetIso));

  useEffect(() => {
    setTimeLeft(computeTimeLeft(targetIso));
    if (!targetIso) return undefined;

    const interval = setInterval(() => {
      setTimeLeft(computeTimeLeft(targetIso));
    }, 1000);
    return () => clearInterval(interval);
  }, [targetIso]);

  return timeLeft;
}
