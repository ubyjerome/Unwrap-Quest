import { Gift } from "../components/icons";
import { PageShell } from "../components/PageShell";
import { ButtonLink } from "../components/Button";
import { LoadingStatus } from "../components/LoadingStatus";
import { useAuth } from "../context/AuthContext";

export function SplashPage() {
  const { user, loading } = useAuth();

  return (
    <PageShell className="justify-between">
      <div className="flex flex-1 flex-col justify-center py-10">
        <div className="mb-3 flex justify-center">
          <Gift
            className="h-20 w-20 rotate-6 text-gold"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>

        <div className="text-center">
          <h1 className="whitespace-nowrap text-[2.25rem] font-black text-cream sm:text-[2.6rem]">
            Unwrap <span className="text-gold">Quest</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xs text-base font-semibold text-cream-300">
            One festive act a day, shared with your favorite people. Complete kindness,
            collect points, and cheer each other on.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-3">
          <div className="card-surface flex min-h-44 -rotate-3 flex-col justify-center rounded-3xl p-3 text-center">
            <p className="text-sm font-extrabold text-cream">Daily acts</p>
            <p className="mt-2 text-xs font-semibold text-cream-400">
              A small kindness unlocked each day.
            </p>
          </div>
          <div className="card-surface flex min-h-44 flex-col justify-center rounded-3xl p-3 text-center">
            <p className="text-sm font-extrabold text-cream">Group play</p>
            <p className="mt-2 text-xs font-semibold text-cream-400">
              Take on the trail with your people.
            </p>
          </div>
          <div className="card-surface flex min-h-44 rotate-3 flex-col justify-center rounded-3xl p-3 text-center">
            <p className="text-sm font-extrabold text-cream">Leaderboard</p>
            <p className="mt-2 text-xs font-semibold text-cream-400">
              Collect points and climb together.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2 pb-2">
        {loading ? (
          <div aria-busy="true">
            <LoadingStatus message="Checking your session." />
            <div className="skeleton h-12 w-full rounded-full" />
          </div>
        ) : (
          <ButtonLink
            to={user ? "/" : "/login"}
            fullWidth
          >
            {user ? "Open your dashboard" : "Start the challenge"}
          </ButtonLink>
        )}

        {!loading ? (
          <ButtonLink
            to={user ? "/account" : "/signup"}
            variant="ghost"
            fullWidth
          >
            {user ? "View your account" : "Create an account"}
          </ButtonLink>
        ) : null}
      </div>
    </PageShell>
  );
}
