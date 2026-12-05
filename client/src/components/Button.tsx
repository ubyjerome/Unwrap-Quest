import { LoaderCircle } from "./icons";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { useHaptics } from "../lib/haptics";

type ButtonVariant = "gold" | "ghost" | "dark" | "candy" | "softGold";

const variantStyles: Record<ButtonVariant, string> = {
  gold: "bg-gold text-forest-950 shadow-gold hover:bg-gold-400",
  ghost: "border border-white/20 bg-white/5 text-cream hover:bg-white/10",
  dark: "border border-white/10 bg-forest-950/70 text-cream hover:bg-forest-950/90",
  candy: "bg-candy-600 text-cream shadow-candy hover:bg-candy-700",
  softGold: "border border-gold/40 bg-gold/10 text-gold hover:bg-gold/15",
};

const baseStyles =
  "press inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-center text-base font-bold disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = "gold",
  loading = false,
  fullWidth = false,
  icon,
  className = "",
  children,
  disabled,
  onPointerDown,
  ...rest
}: ButtonProps) {
  const { fire } = useHaptics();
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      {...rest}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`${baseStyles} ${variantStyles[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
      onPointerDown={(event) => {
        if (!isDisabled) {
          fire("light");
        }
        onPointerDown?.(event);
      }}
    >
      {loading ? (
        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
      ) : (
        icon
      )}
      <span className="min-w-0 text-balance">{children}</span>
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

export function ButtonLink({
  variant = "gold",
  fullWidth = false,
  icon,
  className = "",
  children,
  onPointerDown,
  ...rest
}: ButtonLinkProps) {
  const { fire } = useHaptics();

  return (
    <Link
      {...rest}
      onPointerDown={(event) => {
        fire("light");
        onPointerDown?.(event);
      }}
      className={`${baseStyles} ${variantStyles[variant]} ${fullWidth ? "w-full" : ""} ${className ?? ""}`}
    >
      {icon}
      <span className="min-w-0 text-balance">{children}</span>
    </Link>
  );
}

type IconButtonVariant = "dark" | "ghost" | "gold";

const iconVariantStyles: Record<IconButtonVariant, string> = {
  dark: "border border-white/10 bg-forest-950/60 text-cream hover:bg-forest-950/85",
  ghost: "border border-white/15 bg-white/5 text-cream hover:bg-white/10",
  gold: "bg-gold text-forest-950 shadow-gold hover:bg-gold-400",
};

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: IconButtonVariant;
  children: ReactNode;
}

export function IconButton({
  label,
  variant = "dark",
  className = "",
  children,
  onPointerDown,
  ...rest
}: IconButtonProps) {
  const { fire } = useHaptics();

  return (
    <button
      {...rest}
      type={rest.type ?? "button"}
      aria-label={label}
      title={label}
      className={`press inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full disabled:opacity-50 ${iconVariantStyles[variant]} ${className}`}
      onPointerDown={(event) => {
        fire("light");
        onPointerDown?.(event);
      }}
    >
      {children}
    </button>
  );
}
