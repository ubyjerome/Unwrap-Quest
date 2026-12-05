import {
  ArrowRight,
  Gift,
  Plus,
  RefreshCw,
  Users,
  UserPlus,
  UserRound,
  Star,
  Sparkles,
  AlertCircle,
} from "../components/icons";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { GroupSummary } from "@xmas/shared";
import { PageShell } from "../components/PageShell";
import { Button, ButtonLink, IconButton } from "../components/Button";
import { LoadingStatus } from "../components/LoadingStatus";
import { TopBar } from "../components/TopBar";
import { useAuth } from "../context/AuthContext";
import { api, ApiRequestError } from "../lib/api";
import { useHaptics } from "../lib/haptics";

export function DashboardPage() {
  const { user } = useAuth();
  const { fire } = useHaptics();
  const navigate = useNavigate();

  const [groups, setGroups] = useState<GroupSummary[] | null>(null);
  const [error, setError] = useState("");
  const [reloading, setReloading] = useState(false);

  const loadGroups = useCallback(
    async (signal?: AbortSignal) => {
      setError("");
      try {
        const response = await api.get<{ groups: GroupSummary[] }>("/groups", signal);
        setGroups(response.groups);
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === "AbortError") {
          return;
        }
        if (requestError instanceof ApiRequestError && requestError.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setError(
          requestError instanceof ApiRequestError
            ? requestError.message
            : "Could not load your groups.",
        );
      }
    },
    [navigate],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadGroups(controller.signal);
    return () => controller.abort();
  }, [loadGroups]);

  async function refresh() {
    setReloading(true);
    await loadGroups();
    setReloading(false);
  }

  const totalPoints = groups?.reduce((total, group) => total + group.points, 0) ?? 0;
  const totalDays = groups?.reduce((total, group) => total + group.completedDays, 0) ?? 0;

  return (
    <PageShell>
      <TopBar
        center={
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/15 text-gold">
              <Gift className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-cream">Unwrap Quest</p>
            </div>
          </div>
        }
        right={
          <IconButton
            label="Account"
            variant="ghost"
            onClick={() => {
              fire("light");
              navigate("/account");
            }}
          >
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        }
      />

      <section className="mb-6">
        <h1 className="text-3xl font-black text-cream">
          Merry Christmas, {user?.username}.
        </h1>
        <p className="mt-2 text-sm font-semibold text-cream-400">
          {groups && groups.length > 0
            ? "Pick a group and unwrap today's little act of kindness."
            : "Start a group with your people, then take on 25 days together."}
        </p>
      </section>

      <section className="mb-6 grid grid-cols-2 gap-3">
        <div className="card-surface rounded-3xl p-4">
          <div className="flex items-center gap-2 text-gold">
            <Star className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-bold text-cream-300">Points across groups</span>
          </div>
          <p className="mt-1 text-3xl font-black text-cream">{totalPoints}</p>
        </div>
        <div className="card-surface rounded-3xl p-4">
          <div className="flex items-center gap-2 text-gold">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-bold text-cream-300">Completions across groups</span>
          </div>
          <p className="mt-1 text-3xl font-black text-cream">{totalDays}</p>
        </div>
      </section>

      <section className="mb-6 grid grid-cols-2 gap-3">
        <ButtonLink
          to="/groups/new"
          icon={<Plus className="h-5 w-5" aria-hidden="true" />}
          fullWidth
        >
          Create group
        </ButtonLink>
        <ButtonLink
          to="/groups/join"
          variant="ghost"
          icon={<UserPlus className="h-5 w-5" aria-hidden="true" />}
          fullWidth
        >
          Join group
        </ButtonLink>
      </section>

      <section className="flex-1">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-cream">Your groups</h2>
          <IconButton
            label="Refresh groups"
            variant="ghost"
            onClick={() => void refresh()}
            disabled={reloading}
          >
            <RefreshCw
              className={`h-4 w-4 ${reloading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </IconButton>
        </div>

        {error ? (
          <div className="card-surface rounded-3xl border-candy/40 p-4" role="alert">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-candy-200" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-cream">{error}</p>
                <Button variant="ghost" className="mt-3" onClick={() => void refresh()}>
                  Try again
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {!groups && !error ? (
          <div className="space-y-3" aria-busy="true">
            <LoadingStatus message="Loading your groups." />
            <div className="skeleton h-32 rounded-4xl" />
            <div className="skeleton h-32 rounded-4xl" />
          </div>
        ) : null}

        {groups && groups.length === 0 ? (
          <div className="card-surface rounded-4xl p-6 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gold/10 text-gold">
              <Users className="h-8 w-8" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-xl font-black text-cream">No groups yet</h3>
            <p className="mx-auto mt-2 max-w-xs text-sm font-semibold text-cream-400">
              Create a group and share the code, or join one with a code from a friend.
            </p>
            <div className="mt-5 grid gap-2">
              <ButtonLink to="/groups/new" fullWidth>
                Create your first group
              </ButtonLink>
              <ButtonLink to="/groups/join" variant="ghost" fullWidth>
                Join with a code
              </ButtonLink>
            </div>
          </div>
        ) : null}

        {groups && groups.length > 0 ? (
          <div className="space-y-3">
            {groups.map((group) => (
              <Link
                key={group.id}
                to={`/groups/${group.id}`}
                onPointerDown={() => fire("light")}
                className="press card-surface block rounded-4xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-extrabold text-cream">
                      {group.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-3 text-xs font-bold text-cream-400">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        {group.memberCount} {group.memberCount === 1 ? "person" : "people"}
                      </span>
                      <span>{group.completedDays} of 25 days</span>
                    </p>
                  </div>
                  <span className="flex items-center gap-1 rounded-full bg-gold/15 px-3 py-1 text-sm font-extrabold text-gold">
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    {group.points}
                  </span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-forest-950/70">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-300"
                    style={{ width: `${Math.min(100, (group.completedDays / 25) * 100)}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-gold-300">
                    Open group
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-bold text-cream-300">
                    Code {group.joinCode}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      <p className="mt-8 text-center text-xs font-semibold text-cream-400">
        Signed in as {user?.username}
      </p>
    </PageShell>
  );
}
