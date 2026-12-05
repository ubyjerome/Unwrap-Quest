import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, Info, X } from "../components/icons";

type ToastTone = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
  duration: number;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const toneStyles: Record<ToastTone, string> = {
  success: "border-gold/40 bg-forest-800/95 text-cream",
  error: "border-candy/50 bg-[#3a1717]/95 text-cream",
  info: "border-white/15 bg-forest-800/95 text-cream",
};

const toneDurations: Record<ToastTone, number> = {
  success: 3400,
  error: 0,
  info: 5000,
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  if (tone === "success") {
    return <CheckCircle2 className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />;
  }
  if (tone === "error") {
    return <AlertCircle className="h-5 w-5 shrink-0 text-candy-200" aria-hidden="true" />;
  }
  return <Info className="h-5 w-5 shrink-0 text-cream-300" aria-hidden="true" />;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Map<number, number>());
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const schedule = useCallback(
    (id: number, duration: number) => {
      const existing = timers.current.get(id);
      if (existing !== undefined) {
        window.clearTimeout(existing);
        timers.current.delete(id);
      }
      if (duration <= 0) {
        return;
      }
      const timer = window.setTimeout(() => {
        timers.current.delete(id);
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, duration);
      timers.current.set(id, timer);
    },
    [],
  );

  const pause = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const id = nextId.current;
      nextId.current += 1;
      const duration = toneDurations[tone];

      setToasts((current) => [...current.slice(-2), { id, message, tone, duration }]);
      schedule(id, duration);
    },
    [schedule],
  );

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-[80] flex flex-col items-center gap-2 px-4">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-3xl border px-4 py-3 shadow-card backdrop-blur ${toneStyles[toast.tone]} animate-fadeUp`}
              role={toast.tone === "error" ? "alert" : "status"}
              aria-atomic="true"
              onMouseEnter={() => pause(toast.id)}
              onMouseLeave={() => schedule(toast.id, toast.duration)}
              onFocus={() => pause(toast.id)}
              onBlur={() => schedule(toast.id, toast.duration)}
            >
              <ToastIcon tone={toast.tone} />
              <p className="min-w-0 flex-1 text-sm font-semibold text-cream">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label={`Dismiss notification: ${toast.message}`}
                className="press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-cream-300 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
}
