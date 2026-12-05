import {
  CalendarHeart,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Star,
  X,
} from "./icons";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Activity, Completion } from "@xmas/shared";
import { IconButton } from "./Button";
import { DayIcon } from "./DayIcon";
import { HoldButton } from "./HoldButton";
import { useHaptics } from "../lib/haptics";
import { formatDayDate } from "../lib/dates";

interface DayDetailSheetProps {
  day: number;
  activity: Activity;
  completed: Completion | null;
  unlockedThrough: number;
  onClose: () => void;
  onNavigate: (day: number) => void;
  onComplete: (day: number, note: string) => Promise<void>;
}

export function DayDetailSheet({
  day,
  activity,
  completed,
  unlockedThrough,
  onClose,
  onNavigate,
  onComplete,
}: DayDetailSheetProps) {
  const { fire } = useHaptics();
  const [note, setNote] = useState(completed?.note ?? "");
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  const previousDay = day > 1 ? day - 1 : null;
  const nextDay = day < unlockedThrough ? day + 1 : null;
  const locked = day > unlockedThrough;

  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const root = document.getElementById("root");
    const activeElement = document.activeElement as HTMLElement | null;
    if (!previouslyFocused.current && activeElement) {
      previouslyFocused.current = activeElement;
    }
    root?.setAttribute("inert", "");
    panelRef.current?.focus();

    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) {
        return;
      }

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(focusableSelector),
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) {
        event.preventDefault();
        panelRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;

      if (event.shiftKey && (current === first || current === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = original;
      root?.removeAttribute("inert");
      window.removeEventListener("keydown", onKeyDown);

      const target = previouslyFocused.current;
      if (target && document.contains(target)) {
        target.focus();
      }
    };
  }, [onClose]);

  function goTo(target: number | null) {
    if (target === null) {
      return;
    }
    fire("light");
    onNavigate(target);
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-forest-950/75 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="day-detail-title"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="animate-sheetUp card-surface relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-4xl border-b-0 p-5 pb-safe outline-none sm:rounded-4xl sm:border-b"
        style={{ touchAction: "pan-y" }}
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => {
          const target = event.target as HTMLElement;
          if (target.closest("button, input, textarea, a")) {
            gesture.current = null;
            return;
          }
          gesture.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const start = gesture.current;
          gesture.current = null;
          if (!start) {
            return;
          }

          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;

          if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx < 0) {
              goTo(nextDay);
            } else {
              goTo(previousDay);
            }
          }
        }}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/20 sm:hidden" />

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold">
            <CalendarHeart className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDayDate(day)}
          </span>
          <IconButton label="Close day" onClick={onClose}>
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <span
            className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl border ${
              completed
                ? "border-gold bg-gold text-forest-950"
                : "border-gold/30 bg-gold/10 text-gold"
            }`}
          >
            {completed ? (
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            ) : (
              <DayIcon icon={activity.icon} className="h-8 w-8" />
            )}
          </span>
          <div className="min-w-0">
            <h2 id="day-detail-title" className="text-2xl font-black text-cream">
              {activity.title}
            </h2>
          </div>
        </div>

        <p className="mt-4 text-base font-semibold text-cream-300">{activity.description}</p>

        <div className="mt-4 flex items-center justify-between gap-2 rounded-3xl border border-white/10 bg-forest-950/35 p-2">
          <IconButton
            label="Previous day"
            variant="ghost"
            disabled={previousDay === null}
            onClick={() => goTo(previousDay)}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </IconButton>
          <p className="text-center text-xs font-bold text-cream-400">
            Swipe left or right to move between open days
          </p>
          <IconButton
            label="Next day"
            variant="ghost"
            disabled={nextDay === null}
            onClick={() => goTo(nextDay)}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>

        {completed ? (
          <div className="mt-5 rounded-3xl border border-gold/30 bg-gold/10 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-gold">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                Completed
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-forest-950/60 px-3 py-1 text-sm font-extrabold text-cream">
                <Star className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                {completed.points} points
              </span>
            </div>
            {completed.note ? (
              <p className="mt-3 rounded-2xl bg-forest-950/40 px-3 py-2 text-sm font-semibold text-cream-300">
                {completed.note}
              </p>
            ) : (
              <p className="mt-2 text-xs font-semibold text-cream-400">
                A small act of kindness, wrapped up for the day.
              </p>
            )}
          </div>
        ) : locked ? (
          <div className="mt-5 rounded-3xl border border-white/10 bg-forest-950/40 p-4 text-center">
            <p className="text-sm font-bold text-cream-300">
              This day is still locked. Come back when it opens.
            </p>
          </div>
        ) : (
          <div className="mt-5">
            <label
              className="mb-1.5 block text-sm font-bold text-cream-300"
              htmlFor="day-note"
            >
              Add a note (optional)
            </label>
            <input
              id="day-note"
              className="field"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Called my neighbor and we had a good chat."
              maxLength={280}
              autoComplete="off"
            />
            <p className="mt-1 text-right text-xs font-semibold text-cream-400">
              {note.length}/280
            </p>

            <div className="mt-3">
              <HoldButton onComplete={() => onComplete(day, note.trim())} />
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
