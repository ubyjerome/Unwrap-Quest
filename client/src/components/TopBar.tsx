import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { IconButton } from "./Button";

interface TopBarProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: ReactNode;
  center?: ReactNode;
}

export function TopBar({
  title,
  subtitle,
  showBack = false,
  onBack,
  right,
  center,
}: TopBarProps) {
  const navigate = useNavigate();

  return (
    <header className="mb-5 flex min-h-12 items-center gap-3">
      {showBack ? (
        <IconButton
          label="Go back"
          onClick={() => {
            if (onBack) {
              onBack();
              return;
            }
            navigate(-1);
          }}
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </IconButton>
      ) : null}

      <div className="min-w-0 flex-1">
        {center ?? (
          <>
            {title ? (
              <h1 className="truncate text-xl font-extrabold text-cream">{title}</h1>
            ) : null}
            {subtitle ? (
              <p className="truncate text-sm font-semibold text-cream-400">{subtitle}</p>
            ) : null}
          </>
        )}
      </div>

      {right}
    </header>
  );
}
