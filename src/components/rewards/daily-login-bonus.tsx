"use client";

import Link from "next/link";
import { format } from "date-fns";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Gift,
  Loader2,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useDailyCheckIn } from "@/hooks/useDailyCheckIn";
import { USER_ROUTES } from "@/routes";

function formatDate(value: Date | string | null | undefined, fallback = "—") {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : format(date, "MMM dd, yyyy");
}

/**
 * Daily Login Bonus feature card. Presents the current reward status and drives
 * the claim action through {@link useDailyCheckIn}, rendering one of four states:
 * loading, error, ready-to-claim, and already-claimed.
 */
export function DailyLoginBonus() {
  const {
    status,
    lastCheckIn,
    rewardAmount,
    loading,
    claiming,
    error,
    claimResult,
    claim,
    refresh,
  } = useDailyCheckIn();

  const hasClaimed = status?.hasCheckedInToday ?? false;
  const streak = status?.currentStreak ?? 0;

  return (
    <Card className="w-full max-w-xl border-white/10 bg-slate-900/60 shadow-2xl shadow-purple-950/40 backdrop-blur-xl">
      <CardHeader className="flex-row items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-sm font-medium text-orange-300">
          <Flame className="h-4 w-4" />
          {streak} day streak
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-3 py-1.5 text-sm font-semibold text-purple-200">
          <Sparkles className="h-4 w-4" />
          +{rewardAmount} XP / day
        </span>
      </CardHeader>

      <CardContent className="space-y-6">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={refresh} />
        ) : hasClaimed ? (
          <ClaimedState
            rewardAmount={claimResult?.pointsAwarded ?? rewardAmount}
            streak={streak}
            nextCheckInAvailable={status?.nextCheckInAvailable ?? null}
          />
        ) : (
          <ReadyState
            rewardAmount={rewardAmount}
            lastCheckIn={lastCheckIn}
            claiming={claiming}
            onClaim={claim}
          />
        )}

        <div className="border-t border-white/10 pt-4 text-center">
          <Link
            href={USER_ROUTES.PROFILE_POINTS}
            className="inline-flex items-center gap-1 text-sm text-slate-400 transition-colors hover:text-white"
          >
            View full points &amp; history
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function ReadyState({
  rewardAmount,
  lastCheckIn,
  claiming,
  onClaim,
}: {
  rewardAmount: number;
  lastCheckIn: Date | string | null;
  claiming: boolean;
  onClaim: () => void;
}) {
  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-500/20 ring-1 ring-purple-500/30">
        <Gift className="h-10 w-10 text-purple-300" />
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white">Your reward is ready</h2>
        <p className="text-slate-400">
          Claim{" "}
          <span className="font-semibold text-purple-300">
            +{rewardAmount} XP
          </span>{" "}
          for logging in today.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-left">
        <InfoTile label="Reward amount" value={`+${rewardAmount} XP`} />
        <InfoTile label="Last claimed" value={formatDate(lastCheckIn, "Never")} />
      </dl>

      <Button
        onClick={onClaim}
        disabled={claiming}
        size="lg"
        className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:from-purple-600 hover:to-indigo-600"
      >
        {claiming ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Claiming…
          </>
        ) : (
          <>
            <Gift className="h-5 w-5" />
            Claim Reward
          </>
        )}
      </Button>
    </div>
  );
}

function ClaimedState({
  rewardAmount,
  streak,
  nextCheckInAvailable,
}: {
  rewardAmount: number;
  streak: number;
  nextCheckInAvailable: Date | string | null;
}) {
  const dayLabel = streak === 1 ? "day" : "days";

  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-500/15 ring-1 ring-green-500/30">
        <CheckCircle2 className="h-10 w-10 text-green-400" />
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white">Reward claimed!</h2>
        <p className="text-slate-400">
          You earned{" "}
          <span className="font-semibold text-green-400">+{rewardAmount} XP</span>{" "}
          today. Your streak is now {streak} {dayLabel}.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-left">
        <InfoTile label="Current streak" value={`${streak} ${dayLabel}`} />
        <InfoTile
          label="Next check-in"
          value={
            nextCheckInAvailable ? formatDate(nextCheckInAvailable) : "Tomorrow"
          }
        />
      </dl>

      <Button disabled size="lg" variant="secondary" className="w-full">
        <CheckCircle2 className="h-5 w-5" />
        Claimed today
      </Button>

      <p className="flex items-center justify-center gap-1.5 text-sm text-slate-500">
        <Clock className="h-4 w-4" />
        Come back tomorrow to keep your streak alive.
      </p>
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="space-y-5 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-500/15 ring-1 ring-red-500/30">
        <AlertCircle className="h-10 w-10 text-red-400" />
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white">Something went wrong</h2>
        <p className="text-slate-400">{message}</p>
      </div>

      <Button
        onClick={onRetry}
        size="lg"
        variant="outline"
        className="w-full border-white/15 text-white hover:bg-white/10"
      >
        Try again
      </Button>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <Loader2 className="h-10 w-10 animate-spin text-purple-400" />
      <p className="text-slate-400">Loading your reward status…</p>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className={cn("rounded-lg border border-white/10 bg-white/5 p-3")}>
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 font-semibold text-white">{value}</dd>
    </div>
  );
}
