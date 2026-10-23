import { useEffect } from 'react';

/**
 * useModal - Custom hook para gestionar modales accesibles.
 * Controla el bloqueo de scroll del body y el cierre mediante la tecla Escape.
 *
 * @param {Object} options
 * @param {boolean} options.isOpen - Estado de visibilidad del modal
 * @param {() => void} [options.onClose] - Callback para cerrar el modal
 * @param {boolean} [options.lockScroll=true] - Si debe bloquear el scroll del documento
 */
export function useModal({ isOpen, onClose, lockScroll = true }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    if (lockScroll) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = originalOverflow;
      };
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, lockScroll]);
}

export default useModal;
