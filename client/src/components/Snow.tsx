import { Snowflake } from "lucide-react";

const flakes = Array.from({ length: 20 }, (_, index) => {
  const left = (index * 37 + 11) % 100;
  const size = 6 + ((index * 13) % 9);
  const duration = 15 + ((index * 7) % 15);
  const delay = -((index * 1.9) % 18);
  const opacity = 0.1 + ((index * 7) % 21) / 100;

  return { left, size, duration, delay, opacity };
});

export function Snow() {
  return (
    <div className="snow-layer" aria-hidden="true">
      {flakes.map((flake, index) => (
        <span
          key={index}
          className="snow-flake animate-snow"
          style={{
            left: `${flake.left}%`,
            width: flake.size,
            height: flake.size,
            "--flake-opacity": flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
          } as React.CSSProperties}
        >
          <Snowflake className="h-full w-full" strokeWidth={1.6} />
        </span>
      ))}
    </div>
  );
}
