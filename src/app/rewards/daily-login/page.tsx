"use client";

import Link from "next/link";
import { ArrowLeft, Loader2, Lock, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DailyLoginBonus } from "@/components/rewards/daily-login-bonus";
import { useAuth } from "@/hooks/useAuth";
import { USER_ROUTES } from "@/routes";

// After signing in, send the user straight back to this page.
const LOGIN_WITH_REDIRECT = `${USER_ROUTES.LOGIN}?redirect=${encodeURIComponent(
  USER_ROUTES.REWARDS_DAILY_LOGIN
)}`;

/**
 * Dedicated Daily Login Bonus page (`/rewards/daily-login`).
 *
 * Guards access with the same Redux auth state used across the app: authenticated
 * users get the claim flow, everyone else sees a sign-in prompt. This makes the
 * page safe to open directly, in addition to the auth check on the home card.
 */
export default function DailyLoginRewardPage() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <main className="relative min-h-screen bg-black text-white">
      {/* Ambient background accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 right-0 h-96 w-96 rounded-full bg-purple-700/15 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-indigo-700/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-10 sm:px-6">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <header className="mb-8 mt-10 text-center">
          <h1 className="text-4xl font-bold sm:text-5xl">
            Daily{" "}
            <span className="bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Login Bonus
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-slate-400">
            Check in every day to earn XP and grow your streak.
          </p>
        </header>

        <div className="flex flex-1 items-start justify-center">
          {isLoading ? (
            <LoadingGate />
          ) : isAuthenticated ? (
            <DailyLoginBonus />
          ) : (
            <AuthGate />
          )}
        </div>
      </div>
    </main>
  );
}

function AuthGate() {
  return (
    <Card className="w-full max-w-md border-white/10 bg-slate-900/60 text-center shadow-2xl backdrop-blur-xl">
      <CardContent className="flex flex-col items-center gap-5 py-10">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-purple-500/15 ring-1 ring-purple-500/30">
          <Lock className="h-8 w-8 text-purple-300" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold text-white">Sign in to claim</h2>
          <p className="text-slate-400">
            Connect your wallet to check in and claim your Daily Login Bonus.
          </p>
        </div>

        <Button
          asChild
          size="lg"
          className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:from-purple-600 hover:to-indigo-600"
        >
          <Link href={LOGIN_WITH_REDIRECT}>
            <Wallet className="h-5 w-5" />
            Connect Wallet to Sign In
          </Link>
        </Button>

        <Link
          href="/"
          className="text-sm text-slate-500 transition-colors hover:text-white"
        >
          Maybe later
        </Link>
      </CardContent>
    </Card>
  );
}

function LoadingGate() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-slate-400">
      <Loader2 className="h-10 w-10 animate-spin text-purple-400" />
      <p>Checking your session…</p>
    </div>
  );
}
