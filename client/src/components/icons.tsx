import type { ImgHTMLAttributes } from "react";

const modules = import.meta.glob("../assets/christmas-icons/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const iconUrls: Record<string, string> = {};

for (const [path, url] of Object.entries(modules)) {
  const name = path.slice(path.lastIndexOf("/") + 1).replace(/\.svg$/, "");
  iconUrls[name] = url;
}

interface IconProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  strokeWidth?: number | string;
  title?: string;
}

interface ChristmasIconProps extends IconProps {
  name: string;
}

function ChristmasIcon({
  name,
  className = "h-5 w-5",
  strokeWidth: _strokeWidth,
  title,
  ...rest
}: ChristmasIconProps) {
  const src = iconUrls[name];

  if (!src) {
    return null;
  }

  return (
    <img
      {...rest}
      src={src}
      alt={title ?? ""}
      aria-hidden={title ? undefined : true}
      className={`inline-block ${className}`}
      draggable={false}
    />
  );
}

export function AlertCircle(props: IconProps) {
  return <ChristmasIcon name="alert-circle" {...props} />;
}

export function ArrowLeft(props: IconProps) {
  return <ChristmasIcon name="arrow-left" {...props} />;
}

export function ArrowRight(props: IconProps) {
  return <ChristmasIcon name="arrow-right" {...props} />;
}

export function CalendarHeart(props: IconProps) {
  return <ChristmasIcon name="calendar-heart" {...props} />;
}

export function CandyCane(props: IconProps) {
  return <ChristmasIcon name="candy-cane" {...props} />;
}

export function Check(props: IconProps) {
  return <ChristmasIcon name="check" {...props} />;
}

export function CheckCircle2(props: IconProps) {
  return <ChristmasIcon name="check-circle" {...props} />;
}

export function ChevronLeft(props: IconProps) {
  return <ChristmasIcon name="chevron-left" {...props} />;
}

export function ChevronRight(props: IconProps) {
  return <ChristmasIcon name="chevron-right" {...props} />;
}

export function CircleDot(props: IconProps) {
  return <ChristmasIcon name="circle-dot" {...props} />;
}

export function Copy(props: IconProps) {
  return <ChristmasIcon name="copy" {...props} />;
}

export function Crown(props: IconProps) {
  return <ChristmasIcon name="crown" {...props} />;
}

export function Gift(props: IconProps) {
  return <ChristmasIcon name="gift" {...props} />;
}

export function Info(props: IconProps) {
  return <ChristmasIcon name="info-circle" {...props} />;
}

export function KeyRound(props: IconProps) {
  return <ChristmasIcon name="key-round" {...props} />;
}

export function LoaderCircle(props: IconProps) {
  return <ChristmasIcon name="loader-circle" {...props} />;
}

export function Lock(props: IconProps) {
  return <ChristmasIcon name="lock" {...props} />;
}

export function LogIn(props: IconProps) {
  return <ChristmasIcon name="log-in" {...props} />;
}

export function LogOut(props: IconProps) {
  return <ChristmasIcon name="log-out" {...props} />;
}

export function Plus(props: IconProps) {
  return <ChristmasIcon name="plus" {...props} />;
}

export function RefreshCw(props: IconProps) {
  return <ChristmasIcon name="refresh" {...props} />;
}

export function Share2(props: IconProps) {
  return <ChristmasIcon name="share-2" {...props} />;
}

export function ShieldCheck(props: IconProps) {
  return <ChristmasIcon name="shield-check" {...props} />;
}

export function Snowflake(props: IconProps) {
  return <ChristmasIcon name="snowflake" {...props} />;
}

export function Sparkles(props: IconProps) {
  return <ChristmasIcon name="sparkles" {...props} />;
}

export function Star(props: IconProps) {
  return <ChristmasIcon name="star" {...props} />;
}

export function Trophy(props: IconProps) {
  return <ChristmasIcon name="trophy" {...props} />;
}

export function UserPlus(props: IconProps) {
  return <ChristmasIcon name="user-plus" {...props} />;
}

export function UserRound(props: IconProps) {
  return <ChristmasIcon name="user-round" {...props} />;
}

export function Users(props: IconProps) {
  return <ChristmasIcon name="users" {...props} />;
}

export function X(props: IconProps) {
  return <ChristmasIcon name="close" {...props} />;
}
