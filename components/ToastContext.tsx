'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

interface ToastState {
  id: number;
  message: string;
  visible: boolean;
}

interface ToastContextValue {
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (removeTimerRef.current) {
      clearTimeout(removeTimerRef.current);
      removeTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback(
    (message: string) => {
      clearTimers();
      const id = Date.now();
      setToast({ id, message, visible: false });

      requestAnimationFrame(() => {
        setToast((prev) => (prev && prev.id === id ? { ...prev, visible: true } : prev));
      });

      hideTimerRef.current = setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? { ...prev, visible: false } : prev));
        removeTimerRef.current = setTimeout(() => {
          setToast((prev) => (prev && prev.id === id ? null : prev));
        }, 220);
      }, 3000);
    },
    [clearTimers]
  );

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-32 md:bottom-20 right-4 md:right-6 z-50 max-w-xs sm:max-w-sm rounded-md border border-[var(--border-subtle)] border-l-4 border-l-[var(--accent)] bg-[var(--bg-surface)] px-4 py-2.5 shadow-md motion-safe:transition-all motion-safe:duration-200 ease-out motion-reduce:transition-none ${
            toast.visible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm bg-[var(--accent)] text-[var(--accent-text)] text-[10px] font-bold">
              ✓
            </span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
