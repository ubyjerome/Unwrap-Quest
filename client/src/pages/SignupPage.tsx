import { AlertCircle, Gift } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PageShell } from "../components/PageShell";
import { TopBar } from "../components/TopBar";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ApiRequestError } from "../lib/api";
import { useHaptics } from "../lib/haptics";

interface FieldErrors {
  username?: string;
  password?: string;
  confirmPassword?: string;
}

const usernamePattern = /^[A-Za-z0-9_]{3,20}$/;

export function SignupPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const { fire } = useHaptics();
  const navigate = useNavigate();
  const location = useLocation();
  const candidate = (location.state as { from?: string } | null)?.from;
  const from = candidate?.startsWith("/") ? candidate : "/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const errors: FieldErrors = {};
    const trimmed = username.trim();

    if (!usernamePattern.test(trimmed)) {
      errors.username =
        "Use 3 to 20 characters with letters, numbers, or underscores.";
    }
    if (password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!validate()) {
      fire("error");
      return;
    }

    setSubmitting(true);
    try {
      const user = await signup(username.trim(), password, confirmPassword);
      fire("success");
      showToast(`Your countdown starts now, ${user.username}.`, "success");
      navigate(from, { replace: true });
    } catch (requestError) {
      fire("error");

      if (requestError instanceof ApiRequestError) {
        if (requestError.code === "INVALID_USERNAME") {
          setFieldErrors({ username: requestError.message });
        } else if (requestError.code === "INVALID_PASSWORD") {
          setFieldErrors({ password: requestError.message });
        } else if (requestError.code === "PASSWORD_MISMATCH") {
          setFieldErrors({ confirmPassword: requestError.message });
        } else if (requestError.code === "USERNAME_TAKEN") {
          setFieldErrors({ username: requestError.message });
        } else {
          setFormError(requestError.message);
        }
      } else {
        setFormError("Could not create your account. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShell>
      <TopBar showBack title="Sign up" />

      <div className="flex flex-1 flex-col justify-center py-4">
        <div className="card-surface animate-fadeUp rounded-4xl p-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-candy/15 text-candy-400">
              <Gift className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-black text-cream">Join the challenge</h2>
              <p className="text-sm font-semibold text-cream-400">
                25 days, one shared leaderboard.
              </p>
            </div>
          </div>

          {formError ? (
            <div
              className="mb-4 flex items-start gap-2 rounded-2xl border border-candy/40 bg-candy/10 px-3 py-2.5 text-sm font-semibold text-cream"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-candy-400" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate>
            <label className="mb-1.5 block text-sm font-bold text-cream-300" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              name="username"
              className={`field ${fieldErrors.username ? "field-error" : ""}`}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                if (fieldErrors.username) {
                  setFieldErrors((current) => ({ ...current, username: undefined }));
                }
              }}
              placeholder="santa_1"
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={fieldErrors.username ? "username-error" : "username-help"}
            />
            {fieldErrors.username ? (
              <p id="username-error" className="mt-1.5 text-sm font-semibold text-candy-400">
                {fieldErrors.username}
              </p>
            ) : (
              <p id="username-help" className="mt-1.5 text-xs font-semibold text-cream-400">
                3 to 20 letters, numbers, or underscores.
              </p>
            )}

            <label
              className="mb-1.5 mt-4 block text-sm font-bold text-cream-300"
              htmlFor="password"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className={`field ${fieldErrors.password ? "field-error" : ""}`}
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((current) => ({ ...current, password: undefined }));
                }
              }}
              placeholder="At least 8 characters"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "password-error" : undefined}
            />
            {fieldErrors.password ? (
              <p id="password-error" className="mt-1.5 text-sm font-semibold text-candy-400">
                {fieldErrors.password}
              </p>
            ) : null}

            <label
              className="mb-1.5 mt-4 block text-sm font-bold text-cream-300"
              htmlFor="confirmPassword"
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className={`field ${fieldErrors.confirmPassword ? "field-error" : ""}`}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((current) => ({ ...current, confirmPassword: undefined }));
                }
              }}
              placeholder="Type it again"
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={fieldErrors.confirmPassword ? "confirm-error" : undefined}
            />
            {fieldErrors.confirmPassword ? (
              <p id="confirm-error" className="mt-1.5 text-sm font-semibold text-candy-400">
                {fieldErrors.confirmPassword}
              </p>
            ) : null}

            <Button type="submit" fullWidth loading={submitting} className="mt-6">
              Create account
            </Button>
          </form>

          <div className="mt-5 flex flex-col items-center text-sm font-semibold text-cream-400">
            <span>Already playing?</span>
            <Link
              className="press inline-flex min-h-12 items-center rounded-full px-4 font-extrabold text-gold"
              to="/login"
              state={location.state}
              onPointerDown={() => fire("light")}
            >
              Log in
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
