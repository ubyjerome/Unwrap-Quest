import { Eye, EyeOff, Lock, User } from "lucide-react";
import { useId, useState, type InputHTMLAttributes } from "react";
import { useHaptics } from "../lib/haptics";

type FieldIcon = "user" | "lock";

interface AuthFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "size"> {
  label: string;
  icon: FieldIcon;
  error?: string;
  hint?: string;
  className?: string;
}

export function AuthField({
  label,
  icon,
  error,
  hint,
  id,
  type = "text",
  className = "",
  ...inputProps
}: AuthFieldProps) {
  const { fire } = useHaptics();
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const describedBy = error
    ? `${fieldId}-error`
    : hint
      ? `${fieldId}-hint`
      : undefined;

  return (
    <div className={className}>
      <label className="sr-only" htmlFor={fieldId}>
        {label}
      </label>

      <div className="relative">
        <span
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cream-400"
          aria-hidden="true"
        >
          {icon === "user" ? (
            <User className="h-5 w-5" strokeWidth={2} />
          ) : (
            <Lock className="h-5 w-5" strokeWidth={2} />
          )}
        </span>

        <input
          {...inputProps}
          id={fieldId}
          type={isPassword && visible ? "text" : type}
          className={`auth-input auth-input-icon ${
            isPassword ? "auth-input-toggle" : ""
          } ${error ? "auth-input-error" : ""}`}
          placeholder={inputProps.placeholder ?? label}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />

        {isPassword ? (
          <button
            type="button"
            className="press absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-cream-400 hover:bg-white/10 hover:text-cream"
            onClick={() => {
              setVisible((current) => !current);
              fire("light");
            }}
            aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={visible}
          >
            {visible ? (
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Eye className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>

      {error ? (
        <p id={`${fieldId}-error`} className="mt-1.5 px-4 text-sm font-semibold text-candy-200">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="mt-1.5 px-4 text-xs font-semibold text-cream-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
