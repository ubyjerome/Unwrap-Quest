import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/AuthCard";
import { AuthField } from "../components/AuthField";
import { Button } from "../components/Button";
import { PageShell } from "../components/PageShell";
import { SignupIllustration } from "../components/illustrations/SignupIllustration";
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
    <PageShell snow={false}>
      <AuthCard
        heading="Register"
        subtitle="Please Register to login"
        illustration={<SignupIllustration className="h-32 w-auto max-w-full" />}
        footer={
          <div>
            <span>Already have an account?</span>{" "}
            <Link
              className="font-extrabold text-gold transition-colors hover:text-candy-200"
              to="/login"
              state={location.state}
              onPointerDown={() => fire("light")}
            >
              Sign In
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
            hint="3 to 20 letters, numbers, or underscores."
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
            autoComplete="new-password"
            value={password}
            hint="At least 8 characters."
            onChange={(event) => {
              setPassword(event.target.value);
              setFormError("");
              if (fieldErrors.password) {
                setFieldErrors((current) => ({ ...current, password: undefined }));
              }
            }}
            error={fieldErrors.password}
          />

          <AuthField
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            label="Confirm password"
            icon="lock"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              setFormError("");
              if (fieldErrors.confirmPassword) {
                setFieldErrors((current) => ({ ...current, confirmPassword: undefined }));
              }
            }}
            error={fieldErrors.confirmPassword}
          />

          {formError ? (
            <p role="alert" className="px-4 text-sm font-semibold text-candy-200">
              {formError}
            </p>
          ) : null}

          <Button type="submit" fullWidth loading={submitting} className="auth-submit">
            {submitting ? "Signing Up" : "Sign Up"}
          </Button>
        </form>
      </AuthCard>
    </PageShell>
  );
}
