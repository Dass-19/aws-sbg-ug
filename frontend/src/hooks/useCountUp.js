import { useState, useEffect, useRef } from 'react';

/**
 * Parses a stat string like '+200', '100%', '+7' into prefix, numeric target, and suffix.
 */
export function parseStatValue(raw) {
  const match = String(raw).match(/^([^\d]*)(\d+)(.*)$/);
  if (!match) return { prefix: '', target: 0, suffix: String(raw) };
  return {
    prefix: match[1] || '',
    target: parseInt(match[2], 10),
    suffix: match[3] || '',
  };
}

/**
 * Custom hook to animate a number counting up from 0 to target when visible.
 * @param {string|number} rawValue - e.g. '+200', '100%', 50
 * @param {number} duration - animation duration in ms (default 1600ms)
 */
export function useCountUp(rawValue, duration = 1600) {
  const { prefix, target, suffix } = parseStatValue(rawValue);
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const node = elementRef.current;
    if (!node) {
      setHasStarted(true);
      return;
    }

    // Check if IntersectionObserver is supported
    if (typeof IntersectionObserver === 'undefined') {
      setHasStarted(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted) return;

    // Check prefers-reduced-motion
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setCount(target);
      return;
    }

    let startTime = null;
    let animationFrameId = null;

    // Easing: easeOutExpo
    const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutExpo(progress);

      const currentVal = Math.round(easedProgress * target);
      setCount(currentVal);

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);

    return () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [hasStarted, target, duration]);

  const displayValue = hasStarted ? `${prefix}${count}${suffix}` : `${prefix}0${suffix}`;

  return { elementRef, displayValue, count, hasStarted };
}
