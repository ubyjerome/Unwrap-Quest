import { CalendarHeart, LogOut, ShieldCheck, UserRound } from "../components/icons";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageShell } from "../components/PageShell";
import { TopBar } from "../components/TopBar";
import { Avatar } from "../components/Avatar";
import { Button, ButtonLink } from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ApiRequestError } from "../lib/api";
import { useHaptics } from "../lib/haptics";
import { formatMemberSince } from "../lib/dates";

export function AccountPage() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const { fire } = useHaptics();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      fire("success");
      showToast("You are logged out. See you soon.", "success");
      navigate("/login", { replace: true });
    } catch (requestError) {
      fire("error");
      showToast(
        requestError instanceof ApiRequestError
          ? requestError.message
          : "Could not log out. Please try again.",
        "error",
      );
    } finally {
      setLoggingOut(false);
      setConfirmingLogout(false);
    }
  }

  return (
    <PageShell snow={false}>
      <TopBar showBack title="Account" />

      <div className="flex flex-1 flex-col justify-center py-4">
        <div className="card-surface animate-fadeUp rounded-4xl p-6 text-center">
          <div className="mb-4 flex justify-center">
            <Avatar username={user?.username ?? "Guest"} size="lg" className="h-20 w-20 text-2xl" />
          </div>

          <h1 className="text-2xl font-black text-cream">{user?.username}</h1>
          <p className="mt-1 text-sm font-semibold text-cream-400">
            Playing Unwrap Quest.
          </p>

          <div className="mt-6 space-y-2 text-left">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-forest-950/35 px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/10 text-gold">
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-cream-400">Username</p>
                <p className="text-sm font-extrabold text-cream">{user?.username}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-forest-950/35 px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/10 text-gold">
                <CalendarHeart className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-cream-400">Member since</p>
                <p className="text-sm font-extrabold text-cream">
                  {user ? formatMemberSince(user.createdAt) : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-forest-950/35 px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/10 text-gold">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-cream-400">Session</p>
                <p className="text-sm font-extrabold text-cream">
                  You stay signed in securely on this device
                </p>
              </div>
            </div>
          </div>

          <ButtonLink to="/" fullWidth className="mt-6">
            Back to dashboard
          </ButtonLink>

          {confirmingLogout ? (
            <div
              role="group"
              aria-label="Confirm log out"
              className="mt-3 rounded-2xl border border-candy/40 bg-candy/10 p-3 text-left"
            >
              <p className="text-sm font-semibold text-cream-300">Log out of this device?</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button
                  variant="candy"
                  loading={loggingOut}
                  onClick={() => void handleLogout()}
                >
                  Log out
                </Button>
                <Button
                  variant="ghost"
                  disabled={loggingOut}
                  onClick={() => setConfirmingLogout(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              fullWidth
              className="mt-3"
              onClick={() => setConfirmingLogout(true)}
              icon={<LogOut className="h-5 w-5" aria-hidden="true" />}
            >
              Log out
            </Button>
          )}
        </div>
      </div>
    </PageShell>
  );
}
