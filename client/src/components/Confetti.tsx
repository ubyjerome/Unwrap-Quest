import { useMemo, type CSSProperties } from "react";

const colors = ["#f5c542", "#fff6e0", "#d64545", "#2a6142", "#ffe08a"];

export function Confetti({ burst }: { burst: number }) {
  const pieces = useMemo(() => {
    if (burst === 0) {
      return [];
    }

    return Array.from({ length: 30 }, (_, index) => {
      const angle = (Math.PI * 2 * index) / 30 + Math.random() * 0.5;
      const distance = 90 + Math.random() * 150;
      return {
        id: `${burst}-${index}`,
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance - 40,
        rotation: Math.random() * 360,
        delay: Math.random() * 120,
        color: colors[index % colors.length],
        width: 6 + Math.random() * 6,
        height: 8 + Math.random() * 8,
        round: Math.random() > 0.6,
      };
    });
  }, [burst]);

  if (pieces.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[75] overflow-hidden" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="animate-sparkle absolute left-1/2 top-1/2 block"
          style={
            {
              width: piece.width,
              height: piece.height,
              backgroundColor: piece.color,
              borderRadius: piece.round ? "9999px" : "2px",
              animationDelay: `${piece.delay}ms`,
              "--dx": `${piece.dx}px`,
              "--dy": `${piece.dy}px`,
              "--rot": `${piece.rotation}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
