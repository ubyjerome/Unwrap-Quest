import { AlertCircle, KeyRound, UserPlus } from "../components/icons";
import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { Group } from "@xmas/shared";
import { PageShell } from "../components/PageShell";
import { TopBar } from "../components/TopBar";
import { Button } from "../components/Button";
import { useToast } from "../context/ToastContext";
import { api, ApiRequestError } from "../lib/api";
import { useHaptics } from "../lib/haptics";

export function JoinGroupPage() {
  const { showToast } = useToast();
  const { fire } = useHaptics();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [code, setCode] = useState(() =>
    (searchParams.get("code") ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6),
  );
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (code.length !== 6) {
      setError("Enter the full 6 character code.");
      fire("error");
      return;
    }

    setJoining(true);
    try {
      const response = await api.post<{ group: Group }>("/groups/join", { code });
      fire("success");
      showToast(`You joined ${response.group.name}.`, "success");
      navigate(`/groups/${response.group.id}`, { replace: true });
    } catch (requestError) {
      fire("error");
      setError(
        requestError instanceof ApiRequestError
          ? requestError.message
          : "Could not join the group. Please try again.",
      );
    } finally {
      setJoining(false);
    }
  }

  return (
    <PageShell snow={false}>
      <TopBar showBack title="Join group" />

      <div className="flex flex-1 flex-col justify-center py-4">
        <div className="card-surface animate-fadeUp rounded-4xl p-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
              <UserPlus className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-black text-cream">Join group</h1>
              <p className="text-sm font-semibold text-cream-400">
                Ask your group for the 6 character code.
              </p>
            </div>
          </div>

          {error ? (
            <div
              className="mb-4 flex items-start gap-2 rounded-2xl border border-candy/40 bg-candy/10 px-3 py-2.5 text-sm font-semibold text-cream"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-candy-200" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate>
            <label className="mb-1.5 block text-sm font-bold text-cream-300" htmlFor="joinCode">
              Join code
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gold/70"
                aria-hidden="true"
              />
              <input
                id="joinCode"
                name="joinCode"
                className={`field pl-12 text-center font-mono text-2xl font-black ${error ? "field-error" : ""}`}
                value={code}
                onChange={(event) => {
                  const next = event.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "")
                    .slice(0, 6);
                  setCode(next);
                  if (error) {
                    setError("");
                  }
                }}
                placeholder="ABC234"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={6}
                inputMode="text"
                aria-invalid={Boolean(error)}
                aria-describedby="join-code-help"
              />
            </div>
            <p id="join-code-help" className="mt-1.5 text-xs font-semibold text-cream-400">
              Codes avoid 0, O, 1, and I. Letters and numbers only.
            </p>

            <Button type="submit" fullWidth loading={joining} className="mt-6">
              Join group
            </Button>
          </form>
        </div>
      </div>
    </PageShell>
  );
}
