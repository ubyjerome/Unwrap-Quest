import {
  AlertCircle,
  CalendarHeart,
  Check,
  Copy,
  Crown,
  RefreshCw,
  Share2,
  Sparkles,
  Star,
  Trophy,
  Users,
} from "../components/icons";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  activities,
  getActivity,
  type CompletionResult,
  type GroupDetails,
  type LeaderboardEntry,
} from "@xmas/shared";
import { PageShell } from "../components/PageShell";
import { TopBar } from "../components/TopBar";
import { Avatar } from "../components/Avatar";
import { Button, ButtonLink, IconButton } from "../components/Button";
import { Confetti } from "../components/Confetti";
import { DayDetailSheet } from "../components/DayDetailSheet";
import { DayMap } from "../components/DayMap";
import { LoadingStatus } from "../components/LoadingStatus";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api, ApiRequestError } from "../lib/api";
import { formatCountdown } from "../lib/dates";
import { useHaptics } from "../lib/haptics";
import { copyText, shareText } from "../lib/share";

type Tab = "map" | "board";

export function GroupPage() {
  const { id } = useParams<{ id: string }>();
  const groupId = id ?? "";
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { fire } = useHaptics();

  const [details, setDetails] = useState<GroupDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<Tab>("map");
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [boardLoading, setBoardLoading] = useState(false);
  const [boardError, setBoardError] = useState("");
  const [burst, setBurst] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [now, setNow] = useState(Date.now());
  const offset = useRef(0);
  const unlockReloaded = useRef<string | null>(null);

  const loadDetails = useCallback(
    async (options: { signal?: AbortSignal; silent?: boolean } = {}) => {
      if (!groupId) {
        return;
      }

      if (!options.silent) {
        setLoading(true);
      }
      setError("");

      try {
        const data = await api.get<GroupDetails>(`/groups/${groupId}`, options.signal);
        offset.current = new Date(data.serverTime).getTime() - Date.now();
        setDetails(data);
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === "AbortError") {
          return;
        }

        if (requestError instanceof ApiRequestError) {
          if (requestError.status === 401) {
            navigate("/login", { replace: true });
            return;
          }
          if (requestError.status === 403 || requestError.status === 404) {
            showToast(requestError.message, "error");
            navigate("/", { replace: true });
            return;
          }
          setError(requestError.message);
        } else {
          setError("Could not load this group. Please try again.");
        }
      } finally {
        if (!options.silent) {
          setLoading(false);
        }
      }
    },
    [groupId, navigate, showToast],
  );

  const loadLeaderboard = useCallback(
    async (silent = false) => {
      if (!groupId) {
        return;
      }

      if (!silent) {
        setBoardLoading(true);
      }
      setBoardError("");

      try {
        const response = await api.get<{ leaderboard: LeaderboardEntry[] }>(
          `/groups/${groupId}/leaderboard`,
        );
        setLeaderboard(response.leaderboard);
      } catch (requestError) {
        if (requestError instanceof ApiRequestError && requestError.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        if (!silent) {
          setBoardError(
            requestError instanceof ApiRequestError
              ? requestError.message
              : "Could not load the leaderboard.",
          );
        }
      } finally {
        if (!silent) {
          setBoardLoading(false);
        }
      }
    },
    [groupId, navigate],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadDetails({ signal: controller.signal });
    return () => controller.abort();
  }, [loadDetails]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (tab === "board") {
      void loadLeaderboard();
    }
  }, [tab, loadLeaderboard]);

  useEffect(() => {
    void loadLeaderboard(true);
  }, [loadLeaderboard]);

  const completedDays = useMemo(
    () => new Set(details?.completions.map((completion) => completion.day) ?? []),
    [details],
  );

  const members = details?.members ?? [];
  const totalGroupPoints = members.reduce((total, member) => total + member.points, 0);
  const visibleMembers = members.slice(0, 4);
  const extraMembers = Math.max(0, members.length - visibleMembers.length);
  const selectedActivity = selectedDay ? getActivity(selectedDay) ?? null : null;
  const selectedCompletion =
    details?.completions.find((completion) => completion.day === selectedDay) ?? null;

  const serverNow = now + offset.current;
  const remainingMs = details?.nextUnlockAt
    ? new Date(details.nextUnlockAt).getTime() - serverNow
    : 0;
  const countdown = details?.nextUnlockAt ? formatCountdown(remainingMs) : "All open";
  const countdownLabel =
    details && details.nextUnlockAt
      ? details.unlockedThrough === 0
        ? "Christmas begins in"
        : `Day ${details.unlockedThrough + 1} unlocks in`
      : "Every day is open";
  const firstIncomplete = activities.find((activity) => !completedDays.has(activity.day));
  const todayDay =
    details && details.unlockedThrough >= 25
      ? firstIncomplete?.day ?? 0
      : details?.unlockedThrough ?? 0;

  useEffect(() => {
    if (!details?.nextUnlockAt) {
      return;
    }

    if (remainingMs > 0) {
      unlockReloaded.current = null;
      return;
    }

    if (unlockReloaded.current === details.nextUnlockAt) {
      return;
    }

    unlockReloaded.current = details.nextUnlockAt;
    void loadDetails({ silent: true });
  }, [details?.nextUnlockAt, loadDetails, remainingMs]);

  async function refresh() {
    setRefreshing(true);
    await loadDetails({ silent: true });
    if (tab === "board") {
      await loadLeaderboard(true);
    }
    setRefreshing(false);
    fire("success");
  }

  function handleSelectDay(day: number) {
    if (!details) {
      return;
    }

    if (day > details.unlockedThrough) {
      fire("error");
      showToast(`Day ${day} unlocks on December ${day}.`, "info");
      return;
    }

    fire("light");
    setSelectedDay(day);
  }

  async function handleComplete(day: number, note: string) {
    if (!groupId) {
      throw new Error("Missing group");
    }

    try {
      const result = await api.post<CompletionResult>(
        `/groups/${groupId}/completions`,
        { day, note },
      );

      setBurst((current) => current + 1);
      showToast(`Day ${day} complete. ${result.completion.points} points added.`, "success");

      setDetails((current) => {
        if (!current) {
          return current;
        }

        const completions = [
          ...current.completions.filter((completion) => completion.day !== day),
          result.completion,
        ].sort((left, right) => left.day - right.day);

        return {
          ...current,
          unlockedThrough: Math.max(current.unlockedThrough, result.unlockedThrough),
          completions,
          members: current.members.map((member) =>
            member.id === user?.id
              ? {
                  ...member,
                  points: result.totalPoints,
                  completedDays: completions.length,
                }
              : member,
          ),
        };
      });

      void loadDetails({ silent: true });
      void loadLeaderboard(true);
    } catch (requestError) {
      fire("error");
      showToast(
        requestError instanceof ApiRequestError
          ? requestError.message
          : "Could not complete this day. Please try again.",
        "error",
      );
      throw requestError;
    }
  }

  async function handleCopyCode() {
    if (!details) {
      return;
    }

    const copied = await copyText(details.group.joinCode);
    if (copied) {
      setCopiedCode(true);
      fire("success");
      showToast("Join code copied.", "success");
      window.setTimeout(() => setCopiedCode(false), 2200);
    } else {
      fire("error");
      showToast("Could not copy the code.", "error");
    }
  }

  async function handleShareGroup() {
    if (!details) {
      return;
    }

    const url = `${window.location.origin}/groups/join?code=${details.group.joinCode}`;
    const shared = await shareText(
      "Join my Unwrap Quest group",
      `Join "${details.group.name}" with code ${details.group.joinCode}.`,
      url,
    );

    if (shared) {
      fire("success");
      return;
    }

    const copied = await copyText(url);
    if (copied) {
      fire("success");
      showToast("Share link copied.", "success");
    } else {
      showToast("Share the join code manually.", "error");
    }
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    let next: Tab | null = null;

    if (event.key === "ArrowLeft" || event.key === "Home") {
      next = "map";
    } else if (event.key === "ArrowRight" || event.key === "End") {
      next = "board";
    }

    if (!next) {
      return;
    }

    event.preventDefault();
    if (next !== tab) {
      setTab(next);
      fire("light");
    }
    document.getElementById(`group-tab-${next}`)?.focus();
  }

  if (loading && !details) {
    return (
      <PageShell>
        <TopBar showBack title="Loading group" />
        <LoadingStatus message="Loading your group." />
        <div className="space-y-3" aria-busy="true">
          <div className="skeleton h-40 rounded-4xl" />
          <div className="skeleton h-44 rounded-4xl" />
          <div className="skeleton h-14 rounded-full" />
          <div className="skeleton h-72 rounded-4xl" />
        </div>
      </PageShell>
    );
  }

  if (error && !details) {
    return (
      <PageShell>
        <TopBar showBack title="Group" />
        <div className="card-surface rounded-4xl p-6 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-candy/15 text-candy-200">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-black text-cream">Something went wrong</h2>
          <p className="mt-2 text-sm font-semibold text-cream-400">{error}</p>
          <Button fullWidth className="mt-5" onClick={() => void loadDetails()}>
            Try again
          </Button>
          <ButtonLink to="/" variant="ghost" fullWidth className="mt-2">
            Back to dashboard
          </ButtonLink>
        </div>
      </PageShell>
    );
  }

  if (!details) {
    return null;
  }

  return (
    <PageShell>
      <Confetti burst={burst} />
      <TopBar
        showBack
        title={details.group.name}
        subtitle={`${members.length} ${members.length === 1 ? "member" : "members"}`}
        right={
          <IconButton label="Refresh group" onClick={() => void refresh()} disabled={refreshing}>
            <RefreshCw
              className={`h-5 w-5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </IconButton>
        }
      />

      <section className="card-surface rounded-4xl p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex -space-x-3">
            {visibleMembers.map((member) => (
              <Avatar
                key={member.id}
                username={member.username}
                size="md"
                className="ring-2 ring-forest-900"
              />
            ))}
            {extraMembers > 0 ? (
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-forest-950 text-xs font-black text-cream ring-2 ring-forest-900">
                +{extraMembers}
              </span>
            ) : null}
          </div>

          <div className="text-right">
            <p className="inline-flex items-center gap-1 text-xs font-bold text-cream-400">
              <Trophy className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              Group points
            </p>
            <p className="text-2xl font-black text-gold">{totalGroupPoints}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-3xl border border-white/10 bg-forest-950/40 px-3 py-2">
          <div>
            <p className="text-xs font-bold text-cream-400">JOIN CODE</p>
            <p className="font-mono text-lg font-black text-cream">{details.group.joinCode}</p>
          </div>
          <div className="flex gap-2">
            <IconButton label="Copy join code" variant="ghost" onClick={() => void handleCopyCode()}>
              {copiedCode ? (
                <Check className="h-5 w-5 text-gold" aria-hidden="true" />
              ) : (
                <Copy className="h-5 w-5" aria-hidden="true" />
              )}
            </IconButton>
            <IconButton label="Share group" variant="ghost" onClick={() => void handleShareGroup()}>
              <Share2 className="h-5 w-5" aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </section>

      <section className="mt-4 overflow-hidden rounded-4xl bg-gradient-to-br from-candy-600 to-candy-700 p-5 shadow-candy">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-cream">{countdownLabel}</p>
            <p className="mt-1 text-3xl font-black text-cream tabular-nums">{countdown}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-950/25 px-3 py-1.5 text-xs font-bold text-cream">
            <CalendarHeart className="h-3.5 w-3.5" aria-hidden="true" />
            {completedDays.size}/25
          </span>
        </div>

        <div className="mt-4 flex h-4 items-end gap-[3px]" aria-hidden="true">
          {Array.from({ length: 25 }, (_, index) => {
            const day = index + 1;
            const completed = completedDays.has(day);
            const open = day <= details.unlockedThrough;
            return (
              <span
                key={day}
                className={`flex-1 rounded-full ${
                  completed
                    ? "bg-gold-300"
                    : open
                      ? "bg-cream/80"
                      : "bg-forest-950/30"
                }`}
                style={{ height: index % 5 === 0 ? 14 : 9 }}
              />
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex -space-x-2">
            {visibleMembers.map((member) => (
              <Avatar
                key={member.id}
                username={member.username}
                size="sm"
                className="ring-2 ring-candy-600"
              />
            ))}
            {extraMembers > 0 ? (
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-candy-600 text-xs font-bold text-cream ring-2 ring-candy-600">
                +{extraMembers}
              </span>
            ) : null}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-cream">
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            {details.completions.length} of your days complete
          </span>
        </div>
      </section>

      <div
        className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-forest-950/45 p-1"
        role="tablist"
        aria-label="Group views"
      >
        <button
          id="group-tab-map"
          type="button"
          role="tab"
          aria-selected={tab === "map"}
          aria-controls="group-panel-map"
          tabIndex={tab === "map" ? 0 : -1}
          onKeyDown={handleTabKeyDown}
          onClick={() => {
            fire("light");
            setTab("map");
          }}
          className={`press min-h-12 rounded-full px-3 text-sm font-bold ${
            tab === "map" ? "bg-gold text-forest-950" : "text-cream-300"
          }`}
        >
          Day map
        </button>
        <button
          id="group-tab-board"
          type="button"
          role="tab"
          aria-selected={tab === "board"}
          aria-controls="group-panel-board"
          tabIndex={tab === "board" ? 0 : -1}
          onKeyDown={handleTabKeyDown}
          onClick={() => {
            fire("light");
            setTab("board");
          }}
          className={`press min-h-12 rounded-full px-3 text-sm font-bold ${
            tab === "board" ? "bg-gold text-forest-950" : "text-cream-300"
          }`}
        >
          Leaderboard
        </button>
      </div>

      {tab === "map" ? (
        <section
          id="group-panel-map"
          className="mt-4 pb-4"
          role="tabpanel"
          aria-labelledby="group-tab-map"
          tabIndex={0}
        >
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-cream">Your 25 day trail</h2>
              <p className="text-xs font-semibold text-cream-400">
                Tap a day to unwrap it. Hold the button to complete.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-bold text-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {completedDays.size} done
            </span>
          </div>

          <DayMap
            unlockedThrough={details.unlockedThrough}
            todayDay={todayDay}
            completedDays={completedDays}
            onSelect={handleSelectDay}
          />
        </section>
      ) : (
        <section
          id="group-panel-board"
          className="mt-4 pb-4"
          role="tabpanel"
          aria-labelledby="group-tab-board"
          tabIndex={0}
        >
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-cream">Live standings</h2>
              <p className="text-xs font-semibold text-cream-400">
                Ten points for every completed day.
              </p>
            </div>
            <IconButton
              label="Refresh leaderboard"
              variant="ghost"
              onClick={() => void loadLeaderboard()}
              disabled={boardLoading}
            >
              <RefreshCw
                className={`h-4 w-4 ${boardLoading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </IconButton>
          </div>

          {boardError ? (
            <div className="card-surface rounded-3xl p-4" role="alert">
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-candy-200"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-cream">{boardError}</p>
                  <Button
                    variant="ghost"
                    className="mt-3"
                    onClick={() => void loadLeaderboard()}
                  >
                    Try again
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          {boardLoading && !leaderboard ? (
            <div className="space-y-2" aria-busy="true">
              <LoadingStatus message="Loading the leaderboard." />
              <div className="skeleton h-20 rounded-3xl" />
              <div className="skeleton h-20 rounded-3xl" />
              <div className="skeleton h-20 rounded-3xl" />
            </div>
          ) : null}

          {leaderboard ? (
            <div className="space-y-2">
              {leaderboard.map((entry) => (
                <div
                  key={entry.userId}
                  className={`flex items-center gap-3 rounded-3xl border px-3 py-3 ${
                    entry.isCurrentUser
                      ? "border-gold/50 bg-gold/10"
                      : "border-white/10 bg-forest-800/60"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      entry.rank === 1
                        ? "bg-gold text-forest-950"
                        : entry.rank === 2
                          ? "bg-cream-300 text-forest-950"
                          : entry.rank === 3
                            ? "bg-forest-600 text-cream"
                            : "bg-forest-950/70 text-cream-300"
                    }`}
                  >
                    {entry.rank === 1 ? (
                      <Crown className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      entry.rank
                    )}
                  </span>

                  <Avatar username={entry.username} size="md" />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-cream">
                      {entry.username}
                      {entry.isCurrentUser ? (
                        <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-xs font-bold text-gold">
                          You
                        </span>
                      ) : null}
                    </p>
                    <p className="flex items-center gap-1 text-xs font-bold text-cream-400">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      {entry.completedDays} of 25 days
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-black text-gold">{entry.points}</p>
                    <p className="text-xs font-bold text-cream-400">points</p>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      )}

      {selectedDay && selectedActivity ? (
        <DayDetailSheet
          key={selectedDay}
          day={selectedDay}
          activity={selectedActivity}
          completed={selectedCompletion}
          unlockedThrough={details.unlockedThrough}
          onClose={() => setSelectedDay(null)}
          onNavigate={setSelectedDay}
          onComplete={handleComplete}
        />
      ) : null}
    </PageShell>
  );
}
