import { AlertCircle, LogIn, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PageShell } from "../components/PageShell";
import { TopBar } from "../components/TopBar";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ApiRequestError } from "../lib/api";
import { useHaptics } from "../lib/haptics";

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const { fire } = useHaptics();
  const navigate = useNavigate();
  const location = useLocation();
  const candidate = (location.state as { from?: string } | null)?.from;
  const from = candidate?.startsWith("/") ? candidate : "/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Enter your username and password.");
      fire("error");
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(username.trim(), password);
      fire("success");
      showToast(`Welcome back, ${user.username}.`, "success");
      navigate(from, { replace: true });
    } catch (requestError) {
      const message =
        requestError instanceof ApiRequestError
          ? requestError.message
          : "Could not log in. Please try again.";
      setError(message);
      fire("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShell>
      <TopBar showBack title="Log in" />

      <div className="flex flex-1 flex-col justify-center py-4">
        <div className="card-surface animate-fadeUp rounded-4xl p-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-black text-cream">Welcome back</h2>
              <p className="text-sm font-semibold text-cream-400">
                Your festive streak is waiting.
              </p>
            </div>
          </div>

          {error ? (
            <div
              className="mb-4 flex items-start gap-2 rounded-2xl border border-candy/40 bg-candy/10 px-3 py-2.5 text-sm font-semibold text-cream"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-candy-400" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate>
            <label className="mb-1.5 block text-sm font-bold text-cream-300" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              name="username"
              className="field"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="santa_1"
            />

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
              className="field"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
            />

            <Button
              type="submit"
              fullWidth
              loading={submitting}
              className="mt-6"
              icon={<LogIn className="h-5 w-5" aria-hidden="true" />}
            >
              Log in
            </Button>
          </form>

          <div className="mt-5 flex flex-col items-center text-sm font-semibold text-cream-400">
            <span>Need an account?</span>
            <Link
              className="press inline-flex min-h-12 items-center rounded-full px-4 font-extrabold text-gold"
              to="/signup"
              state={location.state}
              onPointerDown={() => fire("light")}
            >
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
