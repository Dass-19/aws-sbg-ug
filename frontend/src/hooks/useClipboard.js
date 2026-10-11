import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * useClipboard - Custom hook para copiar al portapapeles con estado transitorio.
 *
 * @param {Object} [options]
 * @param {number} [options.timeout=2500] - Tiempo en ms [contenido retirado]te el cual 'copied' permanece true
 * @returns {{ copied: boolean, copy: (text: string) => Promise<boolean> }}
 */
export function useClipboard({ timeout = 2500 } = {}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  const copy = useCallback(
    async (text) => {
      if (!text) return false;
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          setCopied(false);
        }, timeout);
        return true;
      } catch (err) {
        console.error('Error al copiar al portapapeles:', err);
        setCopied(false);
        return false;
      }
    },
    [timeout]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { copied, copy };
}

export default useClipboard;
