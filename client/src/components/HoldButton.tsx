import { LoaderCircle } from "./icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { useHaptics } from "../lib/haptics";

const HOLD_DURATION_MS = 1000;

interface HoldButtonProps {
  onComplete: () => Promise<void>;
  disabled?: boolean;
}

export function HoldButton({ onComplete, disabled = false }: HoldButtonProps) {
  const { fire } = useHaptics();
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");
  const [confirming, setConfirming] = useState(false);

  const frame = useRef<number | null>(null);
  const pulse = useRef<number | null>(null);
  const hintTimer = useRef<number | null>(null);
  const startTime = useRef(0);
  const holding = useRef(false);
  const completing = useRef(false);
  const working = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const confirmRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (confirming) {
      confirmRef.current?.focus();
    }
  }, [confirming]);

  const stopTimers = useCallback(() => {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    if (pulse.current !== null) {
      window.clearInterval(pulse.current);
      pulse.current = null;
    }
  }, []);

  const showHint = useCallback((message: string) => {
    setHint(message);
    if (hintTimer.current !== null) {
      window.clearTimeout(hintTimer.current);
    }
    hintTimer.current = window.setTimeout(() => setHint(""), 2200);
  }, []);

  const finish = useCallback(async () => {
    if (working.current) {
      return;
    }

    working.current = true;
    stopTimers();
    holding.current = false;
    completing.current = true;
    setBusy(true);

    try {
      await onCompleteRef.current();
      setProgress(1);
      fire("success");
    } catch {
      setProgress(0);
    } finally {
      working.current = false;
      completing.current = false;
      setBusy(false);
    }
  }, [fire, stopTimers]);

  const begin = useCallback(() => {
    if (disabled || busy || holding.current || completing.current) {
      return;
    }

    holding.current = true;
    completing.current = false;
    startTime.current = performance.now();
    setProgress(0);
    setHint("");
    fire("medium");

    pulse.current = window.setInterval(() => {
      fire("light");
    }, 150);

    const tick = (now: number) => {
      const next = Math.min(1, (now - startTime.current) / HOLD_DURATION_MS);
      setProgress(next);

      if (next >= 1) {
        completing.current = true;
        void finish();
        return;
      }

      frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
  }, [busy, disabled, finish, fire]);

  const release = useCallback(() => {
    if (!holding.current) {
      return;
    }

    holding.current = false;
    const elapsed = performance.now() - startTime.current;
    stopTimers();
    setProgress(0);

    if (elapsed < 300) {
      showHint("Hold to complete.");
    } else {
      showHint("Keep holding a little longer.");
    }
  }, [showHint, stopTimers]);

  useEffect(() => {
    return () => {
      stopTimers();
      if (hintTimer.current !== null) {
        window.clearTimeout(hintTimer.current);
      }
    };
  }, [stopTimers]);

  return (
    <div>
      <button
        type="button"
        aria-label="Press and hold for one second to complete this day"
        aria-disabled={disabled || busy}
        aria-busy={busy}
        className="press-none relative flex min-h-14 w-full select-none items-center justify-center overflow-hidden rounded-full border border-gold/50 bg-gold/15 px-5 text-base font-bold text-gold disabled:opacity-60"
        style={{ touchAction: "none" }}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) {
            return;
          }
          event.currentTarget.setPointerCapture?.(event.pointerId);
          begin();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={(event) => {
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            if (!event.repeat) {
              begin();
            }
          }
        }}
        onKeyUp={(event) => {
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            release();
          }
        }}
        onContextMenu={(event) => event.preventDefault()}
        disabled={disabled}
      >
        <span
          aria-hidden="true"
          className="hold-fill absolute inset-y-0 left-0 bg-gradient-to-r from-gold/50 to-gold/80"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
        <span className="relative z-10 flex items-center gap-2">
          {busy ? (
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : null}
          {busy ? "Completing..." : progress > 0 ? "Keep holding" : "Hold to complete"}
        </span>
      </button>

      <div className="mt-2 min-h-5 text-center" aria-live="polite">
        {hint ? (
          <p className="text-sm font-bold text-gold-300">{hint}</p>
        ) : (
          <p className="text-sm font-semibold text-cream-400">
            Press and hold for one second. Each day is worth 10 points.
          </p>
        )}
      </div>

      {!disabled ? (
        confirming ? (
          <div
            role="group"
            aria-label="Confirm completion"
            className="mt-3 rounded-2xl border border-gold/30 bg-forest-950/45 p-3"
          >
            <p className="text-sm font-semibold text-cream-300">Complete this day now?</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                ref={confirmRef}
                type="button"
                disabled={busy}
                onClick={() => {
                  setConfirming(false);
                  void finish();
                }}
                className="press inline-flex min-h-11 items-center justify-center rounded-full bg-gold px-4 text-sm font-bold text-forest-950 disabled:opacity-55"
              >
                Complete day
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="press inline-flex min-h-11 items-center justify-center rounded-full border border-white/20 bg-white/5 px-4 text-sm font-bold text-cream"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={busy}
            className="press mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full px-4 text-sm font-bold text-cream-300 underline decoration-gold/50 underline-offset-4 disabled:opacity-55"
          >
            Prefer not to hold? Complete with a button
          </button>
        )
      ) : null}
    </div>
  );
}
