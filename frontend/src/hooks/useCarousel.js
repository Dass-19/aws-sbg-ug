import { useState, useCallback, useEffect } from 'react';

/**
 * useCarousel - Hook para gestión de carruseles con navegación circular,
 * teclas de flecha y soporte opcional para gestos swipe táctiles.
 *
 * @param {Object} options
 * @param {number} options.totalItems - Cantidad total de elementos
 * @param {number} [options.initialIndex=0] - Índice inicial
 * @param {boolean} [options.enableKeyboard=true] - Habilitar navegación por flechas de teclado
 * @param {number} [options.minSwipeDistance=45] - Distancia mínima para swipe táctil
 */
export function useCarousel({
  totalItems,
  initialIndex = 0,
  enableKeyboard = true,
  minSwipeDistance = 45,
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [direction, setDirection] = useState('right');

  const prev = useCallback(() => {
    if (totalItems <= 0) return;
    setDirection('left');
    setCurrentIndex((curr) => (curr - 1 + totalItems) % totalItems);
  }, [totalItems]);

  const next = useCallback(() => {
    if (totalItems <= 0) return;
    setDirection('right');
    setCurrentIndex((curr) => (curr + 1) % totalItems);
  }, [totalItems]);

  const goTo = useCallback((index) => {
    if (index === currentIndex || totalItems <= 0) return;
    setDirection(index > currentIndex ? 'right' : 'left');
    setCurrentIndex(index);
  }, [currentIndex, totalItems]);

  // Teclas de dirección
  useEffect(() => {
    if (!enableKeyboard) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboard, prev, next]);

  // Swipe táctil
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      next();
    } else if (isRightSwipe) {
      prev();
    }
  };

  const prevIndex = totalItems > 0 ? (currentIndex - 1 + totalItems) % totalItems : 0;
  const nextIndex = totalItems > 0 ? (currentIndex + 1) % totalItems : 0;

  return {
    currentIndex,
    direction,
    prev,
    next,
    goTo,
    prevIndex,
    nextIndex,
    swipeHandlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}

export default useCarousel;
