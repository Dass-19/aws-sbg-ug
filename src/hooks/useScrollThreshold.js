import { useState, useEffect } from 'react';

/**
 * Custom hook to monitor when the window scroll position exceeds a given threshold.
 * Uses passive event listeners for smooth 60fps performance.
 *
 * @param {number} threshold - Scroll Y position in pixels
 * @returns {boolean} Whether window.scrollY > threshold
 */
export function useScrollThreshold(threshold = 20) {
  const [isPastThreshold, setIsPastThreshold] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsPastThreshold(window.scrollY > threshold);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  return isPastThreshold;
}
