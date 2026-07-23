"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  setProfile,
  updateProfile,
  updateTotalPoints,
} from "@/redux/slices/userProfileSlice";
import { userApiService } from "@/services/userApiServices";
import type {
  CheckInStatus,
  DailyCheckInResult,
} from "@/types/user/user.types";

/**
 * XP granted for a daily check-in. Kept in sync with the mock API
 * (`POST /api/user/points/daily-checkin` awards 10) and the rewards card copy
 * ("Earn 10 XP daily"). Used as the static reward amount before a claim.
 */
export const DAILY_REWARD_XP = 10;

export interface UseDailyCheckIn {
  /** Current check-in status from the API (null while loading). */
  status: CheckInStatus | null;
  /** Date of the user's last successful check-in, if any. */
  lastCheckIn: Date | string | null;
  /** Static reward amount to advertise before claiming. */
  rewardAmount: number;
  /** Initial status/profile fetch in flight. */
  loading: boolean;
  /** A claim request is in flight. */
  claiming: boolean;
  /** Human-readable error for the load or claim step. */
  error: string | null;
  /** Result of the most recent successful claim (for success feedback). */
  claimResult: DailyCheckInResult | null;
  /** Perform the daily check-in. */
  claim: () => Promise<void>;
  /** Re-fetch status + profile. */
  refresh: () => Promise<void>;
}

/**
 * Owns the Daily Login Bonus data flow: loading the check-in status, claiming
 * the reward, and keeping the shared Redux profile (points + streak) in sync.
 *
 * Reuses the same services and types as `/my-profile/points` so the two views
 * stay consistent.
 */
export function useDailyCheckIn(): UseDailyCheckIn {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.userProfile.profile);

  const [status, setStatus] = useState<CheckInStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [claimResult, setClaimResult] = useState<DailyCheckInResult | null>(
    null
  );

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch the profile (for total points + last check-in date) alongside the
      // check-in status — the same endpoints the points page uses.
      const [statusRes, profileRes] = await Promise.all([
        userApiService.getCheckInStatus(),
        userApiService.getProfile(),
      ]);

      if (profileRes.success && profileRes.data) {
        dispatch(setProfile(profileRes.data));
      }

      if (statusRes.success && statusRes.data) {
        setStatus(statusRes.data);
      } else {
        setError(statusRes.error || "Unable to load your reward status.");
      }
    } catch {
      setError("Something went wrong while loading your reward status.");
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const claim = useCallback(async () => {
    // Guard against double-submits and claiming after today's check-in.
    if (claiming || status?.hasCheckedInToday) return;

    setClaiming(true);
    setError(null);
    try {
      const result = await userApiService.performDailyCheckIn();

      if (result.success && result.data) {
        const reward = result.data;
        setClaimResult(reward);

        // Reflect the awarded points + streak in the shared profile so the rest
        // of the app (navbar, points page) stays in sync.
        const nextTotal = (profile?.totalPoints ?? 0) + reward.pointsAwarded;
        dispatch(updateTotalPoints(nextTotal));
        dispatch(
          updateProfile({
            dailyCheckin: {
              ...profile?.dailyCheckin,
              lastCheckIn: new Date().toISOString(),
              streak: reward.streakCount,
            },
          })
        );

        // Optimistically switch to the "already claimed today" state. The mock
        // status endpoint is stateless (always returns hasCheckedInToday=false),
        // so we set it locally to give correct post-claim UX.
        const nextCheckIn = new Date();
        nextCheckIn.setDate(nextCheckIn.getDate() + 1);
        nextCheckIn.setHours(0, 0, 0, 0);
        setStatus({
          hasCheckedInToday: true,
          currentStreak: reward.streakCount,
          nextCheckInAvailable: nextCheckIn,
        });

        toast.success("Reward claimed!", { description: reward.message });
      } else {
        const message = result.error || "Failed to claim your reward.";
        setError(message);
        toast.error("Claim failed", { description: message });
      }
    } catch {
      const message = "Something went wrong. Please try again.";
      setError(message);
      toast.error("Claim failed", { description: message });
    } finally {
      setClaiming(false);
    }
  }, [claiming, status, profile, dispatch]);

  return {
    status,
    lastCheckIn: profile?.dailyCheckin?.lastCheckIn ?? null,
    rewardAmount: DAILY_REWARD_XP,
    loading,
    claiming,
    error,
    claimResult,
    claim,
    refresh: loadStatus,
  };
}
