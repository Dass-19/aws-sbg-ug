import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    bar: 'bg-emerald-500',
    iconWrap: 'bg-emerald-50 border-emerald-200 text-emerald-600',
    Icon: CheckCircle2,
    defaultTitle: 'Operación exitosa',
  },
  warning: {
    bar: 'bg-[#ff9900]',
    iconWrap: 'bg-amber-50 border-amber-200 text-amber-700',
    Icon: ShieldAlert,
    defaultTitle: 'Aviso',
  },
  error: {
    bar: 'bg-red-500',
    iconWrap: 'bg-red-50 border-red-200 text-red-600',
    Icon: AlertCircle,
    defaultTitle: 'Error',
  },
  info: {
    bar: 'bg-[#0F47AD]',
    iconWrap: 'bg-blue-50 border-blue-200 text-[#0F47AD]',
    Icon: Info,
    defaultTitle: 'Información',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4500 }) => {
      if (!message) return null;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, title, message }]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          dismissToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      {toasts.length > 0 &&
        createPortal(
          <div
            aria-live="polite"
            aria-atomic="false"
            className="fixed top-5 right-5 z-[110] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
          >
            {toasts.map((toast) => {
              const cfg = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
              const Icon = cfg.Icon;
              return (
                <div
                  key={toast.id}
                  role="status"
                  className="pointer-events-auto rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200"
                >
                  <div className={`h-1 ${cfg.bar}`} />
                  <div className="p-4 flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${cfg.iconWrap}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0 text-xs sm:text-sm">
                      <p className="font-bold text-slate-900 leading-snug">
                        {toast.title || cfg.defaultTitle}
                      </p>
                      <p className="text-slate-600 mt-0.5 leading-relaxed break-words">
                        {toast.message}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => dismissToast(toast.id)}
                      aria-label="Cerrar notificación"
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => null, dismissToast: () => {} };
  }
  return ctx;
}
