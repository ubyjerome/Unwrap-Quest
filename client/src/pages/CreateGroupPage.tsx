import {
  ArrowRight,
  Check,
  Copy,
  Gift,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import type { Group } from "@xmas/shared";
import { PageShell } from "../components/PageShell";
import { TopBar } from "../components/TopBar";
import { Button, ButtonLink } from "../components/Button";
import { Confetti } from "../components/Confetti";
import { useToast } from "../context/ToastContext";
import { api, ApiRequestError } from "../lib/api";
import { useHaptics } from "../lib/haptics";
import { copyText, shareText } from "../lib/share";

export function CreateGroupPage() {
  const { showToast } = useToast();
  const { fire } = useHaptics();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<Group | null>(null);
  const [copied, setCopied] = useState(false);
  const [burst, setBurst] = useState(0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 40) {
      setError("Group name must be 2 to 40 characters.");
      fire("error");
      return;
    }

    setCreating(true);
    try {
      const response = await api.post<{ group: Group }>("/groups", { name: trimmed });
      setCreated(response.group);
      setBurst((current) => current + 1);
      fire("success");
      showToast("Group created. Share the code to fill the sleigh.", "success");
    } catch (requestError) {
      fire("error");
      setError(
        requestError instanceof ApiRequestError
          ? requestError.message
          : "Could not create the group. Please try again.",
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleCopy() {
    if (!created) {
      return;
    }

    const success = await copyText(created.joinCode);
    if (success) {
      setCopied(true);
      fire("success");
      showToast("Join code copied.", "success");
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      showToast("Could not copy the code. Select it manually.", "error");
      fire("error");
    }
  }

  async function handleShare() {
    if (!created) {
      return;
    }

    const url = `${window.location.origin}/groups/join?code=${created.joinCode}`;
    const shared = await shareText(
      "Join my Christmas Countdown group",
      `Join "${created.name}" with code ${created.joinCode}.`,
      url,
    );

    if (shared) {
      fire("success");
      return;
    }

    const copiedLink = await copyText(url);
    if (copiedLink) {
      fire("success");
      showToast("Share link copied.", "success");
    } else {
      fire("error");
      showToast("Sharing is not available here. Share the code manually.", "error");
    }
  }

  if (created) {
    return (
      <PageShell>
        <Confetti burst={burst} />
        <TopBar showBack title="Group created" onBack={() => navigate("/")} />

        <div className="flex flex-1 flex-col justify-center py-4">
          <div className="card-surface animate-fadeUp rounded-4xl p-6 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gold/15 text-gold">
              <Gift className="h-8 w-8" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-3xl font-black text-cream">{created.name}</h1>
            <p className="mt-2 text-sm font-semibold text-cream-400">
              Your group is ready. Share this code so everyone can join the countdown.
            </p>

            <div className="mt-6 rounded-3xl border border-gold/40 bg-gold/10 px-4 py-5">
              <p className="text-xs font-bold text-gold-300">Join code</p>
              <p className="mt-1 font-mono text-4xl font-black text-cream">
                {created.joinCode}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button
                variant="ghost"
                onClick={() => void handleCopy()}
                icon={
                  copied ? (
                    <Check className="h-5 w-5 text-gold" aria-hidden="true" />
                  ) : (
                    <Copy className="h-5 w-5" aria-hidden="true" />
                  )
                }
              >
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                variant="ghost"
                onClick={() => void handleShare()}
                icon={<Share2 className="h-5 w-5" aria-hidden="true" />}
              >
                Share
              </Button>
            </div>

            <ButtonLink
              to={`/groups/${created.id}`}
              fullWidth
              className="mt-4"
              icon={<ArrowRight className="h-5 w-5" aria-hidden="true" />}
            >
              Open the day map
            </ButtonLink>

            <p className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-cream-400">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              You are the first member.
            </p>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <TopBar showBack title="Create group" />

      <div className="flex flex-1 flex-col justify-center py-4">
        <div className="card-surface animate-fadeUp rounded-4xl p-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-black text-cream">Create group</h1>
              <p className="text-sm font-semibold text-cream-400">
                Give your festive crew a name.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <label className="mb-1.5 block text-sm font-bold text-cream-300" htmlFor="groupName">
              Group name
            </label>
            <input
              id="groupName"
              name="groupName"
              className={`field ${error ? "field-error" : ""}`}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) {
                  setError("");
                }
              }}
              placeholder="The Sleigh Crew"
              maxLength={40}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "group-name-error" : "group-name-help"}
            />
            {error ? (
              <p id="group-name-error" className="mt-1.5 text-sm font-semibold text-candy-400">
                {error}
              </p>
            ) : (
              <p id="group-name-help" className="mt-1.5 text-xs font-semibold text-cream-400">
                2 to 40 characters. Keep it merry.
              </p>
            )}

            <div className="mt-6 rounded-3xl border border-white/10 bg-forest-950/40 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gold/10 text-gold">
                  <Gift className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-xs font-semibold text-cream-300">
                  We will generate a 6 character join code with no confusing characters.
                  Share it and your group can play from any phone.
                </p>
              </div>
            </div>

            <Button type="submit" fullWidth loading={creating} className="mt-6">
              Create Group
            </Button>
          </form>
        </div>
      </div>
    </PageShell>
  );
}
