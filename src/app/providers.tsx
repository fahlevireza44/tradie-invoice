import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { seedDatabase } from '../db';

type ToastVariant = 'success' | 'error';

interface ToastState {
  message: string;
  variant: ToastVariant;
}

interface AppContextValue {
  ready: boolean;
  showToast: (message: string, variant?: ToastVariant) => void;
}

const AppContext = createContext<AppContextValue>({
  ready: false,
  showToast: () => {},
});

export function useAppContext() {
  return useContext(AppContext);
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    let active = true;
    seedDatabase()
      .catch(() => {
        // Jika seed gagal, aplikasi tetap berjalan agar pengguna bisa mengisi data manual.
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    setToast({ message, variant });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <AppContext.Provider value={{ ready, showToast }}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`toast ${toast.variant === 'error' ? 'toast-error' : 'toast-success'}`}
        >
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  );
}
