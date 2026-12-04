import { CandyCane, CircleDot, Gift, Star } from "lucide-react";
import type { ActivityIcon } from "@xmas/shared";

interface DayIconProps {
  icon: ActivityIcon;
  className?: string;
}

export function DayIcon({ icon, className = "h-6 w-6" }: DayIconProps) {
  if (icon === "ornament") {
    return <CircleDot className={className} aria-hidden="true" />;
  }
  if (icon === "star") {
    return <Star className={className} aria-hidden="true" />;
  }
  if (icon === "candy") {
    return <CandyCane className={className} aria-hidden="true" />;
  }
  return <Gift className={className} aria-hidden="true" />;
}
