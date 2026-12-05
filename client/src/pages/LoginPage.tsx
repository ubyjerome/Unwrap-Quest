import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { AuthField } from "../components/AuthField";
import { Button } from "../components/Button";
import { PageShell } from "../components/PageShell";
import { LoginIllustration } from "../components/illustrations/LoginIllustration";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ApiRequestError } from "../lib/api";
import { useHaptics } from "../lib/haptics";

interface FieldErrors {
  username?: string;
  password?: string;
}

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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const errors: FieldErrors = {};
    if (!username.trim()) {
      errors.username = "Enter your username.";
    }
    if (!password) {
      errors.password = "Enter your password.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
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
      setFormError(message);
      fire("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShell snow={false}>
      <AuthCard
        heading="Login"
        subtitle="Please Sign In to continue"
        illustration={<LoginIllustration className="h-32 w-auto max-w-full" />}
        footer={
          <div>
            <span>Don't have an account?</span>{" "}
            <Link
              className="font-extrabold text-gold transition-colors hover:text-candy-200"
              to="/signup"
              state={location.state}
              onPointerDown={() => fire("light")}
            >
              Sign Up
            </Link>
          </div>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <AuthField
            id="username"
            name="username"
            label="Username"
            icon="user"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(event) => {
              setUsername(event.target.value);
              setFormError("");
              if (fieldErrors.username) {
                setFieldErrors((current) => ({ ...current, username: undefined }));
              }
            }}
            error={fieldErrors.username}
          />

          <AuthField
            id="password"
            name="password"
            type="password"
            label="Password"
            icon="lock"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setFormError("");
              if (fieldErrors.password) {
                setFieldErrors((current) => ({ ...current, password: undefined }));
              }
            }}
            error={fieldErrors.password}
          />

          {formError ? (
            <p role="alert" className="px-4 text-sm font-semibold text-candy-200">
              {formError}
            </p>
          ) : null}

          <Button type="submit" fullWidth loading={submitting} className="auth-submit">
            {submitting ? "Signing In" : "Sign In"}
          </Button>
        </form>
      </AuthCard>
    </PageShell>
  );
}
