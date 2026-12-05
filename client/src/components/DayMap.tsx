import { Check, Lock } from "./icons";
import { activities, TOTAL_DAYS } from "@xmas/shared";
import { DayIcon } from "./DayIcon";

const SPACING = 96;
const TOP = 52;
const HEIGHT = TOTAL_DAYS * SPACING;
const NODE_SIZE = 64;

function nodePosition(index: number) {
  return {
    x: index % 2 === 0 ? 32 : 68,
    y: TOP + index * SPACING,
  };
}

function buildTrail(count: number): string {
  if (count <= 0) {
    return "";
  }

  const first = nodePosition(0);
  let path = `M ${first.x} ${first.y}`;

  for (let index = 1; index < count; index += 1) {
    const previous = nodePosition(index - 1);
    const current = nodePosition(index);
    const middle = (previous.y + current.y) / 2;
    path += ` C ${previous.x} ${middle}, ${current.x} ${middle}, ${current.x} ${current.y}`;
  }

  return path;
}

interface DayMapProps {
  unlockedThrough: number;
  todayDay: number;
  completedDays: Set<number>;
  onSelect: (day: number) => void;
}

export function DayMap({
  unlockedThrough,
  todayDay,
  completedDays,
  onSelect,
}: DayMapProps) {
  return (
    <div>
      <div className="relative" style={{ height: HEIGHT }}>
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 100 ${HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={buildTrail(TOTAL_DAYS)}
            fill="none"
            stroke="rgba(255, 246, 224, 0.16)"
            strokeWidth={2.5}
            vectorEffect="non-scaling-stroke"
            className="trail-dash"
          />
          <path
            d={buildTrail(Math.max(1, unlockedThrough))}
            fill="none"
            stroke="rgba(245, 197, 66, 0.7)"
            strokeWidth={2.5}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />
        </svg>

        {activities.map((activity, index) => {
          const position = nodePosition(index);
          const day = activity.day;
          const completed = completedDays.has(day);
          const isToday = day === todayDay && !completed;
          const locked = day > unlockedThrough;

          const stateClasses = completed
            ? "border-gold bg-gold text-forest-950 shadow-gold"
            : isToday
              ? "border-gold bg-forest-800/85 text-gold animate-pulseRing shadow-gold"
              : locked
                ? "border-white/10 bg-forest-950/80 text-cream-400 opacity-55"
                : "border-white/15 bg-forest-800/85 text-cream-300 opacity-70";

          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelect(day)}
              aria-label={`Day ${day}, ${activity.title}${
                completed
                  ? ", completed"
                  : locked
                    ? ", locked"
                    : isToday
                      ? ", open today"
                      : ", available"
              }`}
              className="press absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${position.x}%`,
                top: position.y,
                width: NODE_SIZE,
                height: NODE_SIZE,
              }}
            >
              <span
                className={`relative flex h-full w-full items-center justify-center rounded-full border-2 ${stateClasses}`}
              >
                {completed ? (
                  <Check className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
                ) : locked ? (
                  <Lock className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <DayIcon icon={activity.icon} className="h-7 w-7" />
                )}

                <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border border-white/20 bg-forest-950 px-1 text-xs font-bold text-cream">
                  {day}
                </span>

                {isToday ? (
                  <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-forest-950">
                    Open
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-bold text-cream-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-gold" aria-hidden="true" />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border-2 border-gold bg-forest-800" aria-hidden="true" />
          Open today
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Locked
        </span>
      </div>
    </div>
  );
}
