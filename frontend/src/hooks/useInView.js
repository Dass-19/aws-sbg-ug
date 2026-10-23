import { useState, useEffect, useRef } from 'react';

/**
 * useInView
 * Hook para detectar cuando un elemento entra en el viewport y disparar animaciones.
 * @param {Object} options - IntersectionObserver options
 * @param {number} options.threshold - Umbral de visibilidad (default: 0.15)
 * @param {string} options.rootMargin - Margen del root (default: '0px 0px -50px 0px')
 * @param {boolean} options.triggerOnce - Si debe quedarse visible una vez activado (default: true)
 */
export function useInView({
  threshold = 0.15,
  rootMargin = '0px 0px -50px 0px',
  triggerOnce = true,
} = {}) {
  const [isInView, setIsInView] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const node = elementRef.current;
    if (!node) {
      setIsInView(true);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (triggerOnce) {
            observer.disconnect();
          }
        } else if (!triggerOnce) {
          setIsInView(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [threshold, rootMargin, triggerOnce]);

  return { ref: elementRef, isInView };
}
