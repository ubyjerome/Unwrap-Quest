import { Gift, Sparkles, Star, Trophy, Users } from "lucide-react";
import { PageShell } from "../components/PageShell";
import { ButtonLink } from "../components/Button";
import { useAuth } from "../context/AuthContext";

export function SplashPage() {
  const { user, loading } = useAuth();

  return (
    <PageShell className="justify-between">
      <div className="flex flex-1 flex-col justify-center py-10">
        <div className="mb-8 flex justify-center">
          <div className="animate-floaty relative flex h-24 w-24 items-center justify-center rounded-[2rem] border border-gold/40 bg-gold/10 shadow-gold">
            <Gift className="h-12 w-12 text-gold" strokeWidth={1.8} aria-hidden="true" />
            <span className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full bg-candy text-cream shadow-candy">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="text-center">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-cream-300">
            <Star className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            25 days of small kindness
          </p>
          <h1 className="text-[2.6rem] font-black text-cream">
            Christmas
            <span className="block text-gold">Countdown Challenge</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xs text-base font-semibold text-cream-300">
            One festive act a day, shared with your favorite people. Complete kindness,
            collect points, and cheer each other on.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-2">
          <div className="card-surface flex flex-col items-center gap-1 rounded-3xl px-2 py-3 text-center">
            <Gift className="h-5 w-5 text-gold" aria-hidden="true" />
            <span className="text-xs font-bold text-cream-300">Daily acts</span>
          </div>
          <div className="card-surface flex flex-col items-center gap-1 rounded-3xl px-2 py-3 text-center">
            <Users className="h-5 w-5 text-gold" aria-hidden="true" />
            <span className="text-xs font-bold text-cream-300">Group play</span>
          </div>
          <div className="card-surface flex flex-col items-center gap-1 rounded-3xl px-2 py-3 text-center">
            <Trophy className="h-5 w-5 text-gold" aria-hidden="true" />
            <span className="text-xs font-bold text-cream-300">Leaderboard</span>
          </div>
        </div>
      </div>

      <div className="space-y-2 pb-2">
        {loading ? (
          <div className="skeleton h-12 w-full rounded-full" />
        ) : (
          <ButtonLink
            to={user ? "/" : "/login"}
            fullWidth
            icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
          >
            Let the Magic Begin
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
