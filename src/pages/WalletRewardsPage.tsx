import React, { useEffect, useState } from 'react';
import { Calendar, Coins, Flame, PlayCircle } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { useToast } from '@/src/components/ui/Toast';
import { SKILLCOIN_RULES } from '@/src/lib/constants';
import { verifyRewardedAdCompletion } from '@/src/services/apiService';
import {
  claimDailyStreak,
  getUtcDateKey,
  listUserTransactions,
} from '@/src/services/firestoreService';
import type { CoinTransaction } from '@/src/types';

interface WalletRewardsPageProps {
  onOpenAuth: () => void;
}

function formatTransactionType(type: CoinTransaction['type']): string {
  switch (type) {
    case 'welcome_bonus':
      return 'Welcome Bonus';
    case 'daily_streak':
      return 'Daily Streak';
    case 'course_purchase':
      return 'Course Purchase';
    case 'course_sale':
      return 'Course Sale';
    case 'creator_view_reward':
      return 'View Milestone';
    case 'admin_grant':
      return 'Admin Grant';
    case 'admin_deduct':
      return 'Admin Deduction';
    default:
      return type;
  }
}

export function WalletRewardsPage({ onOpenAuth }: WalletRewardsPageProps) {
  const { user, wallet, streak, profile, isDemo, refreshUserData } = useAuth();
  const { showToast } = useToast();

  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [loadingTx, setLoadingTx] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [adStatusMsg, setAdStatusMsg] = useState<string | null>(null);
  const [checkingAd, setCheckingAd] = useState(false);

  const loadTransactions = async () => {
    if (!user) {
      setTransactions([]);
      setLoadingTx(false);
      return;
    }
    setLoadingTx(true);
    try {
      const list = await listUserTransactions(user.uid);
      setTransactions(list);
    } catch {
      setTransactions([]);
    } finally {
      setLoadingTx(false);
    }
  };

  useEffect(() => {
    void loadTransactions();
  }, [user?.uid, wallet?.balance]);

  if (!user || isDemo) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
        <div className="rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-8 sm:p-10">
          <h1 className="font-serif-display text-3xl font-semibold text-[#231B15]">
            SkillCoin Wallet &amp; Daily Streaks
          </h1>
          <p className="mt-2 text-sm text-[#5E5044]">
            Sign in to claim your 10 SkillCoin welcome bonus, track daily check-in streaks, and inspect your transaction ledger.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-6 rounded-lg bg-[#231B15] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#3A2E25]"
          >
            Sign In to View Wallet
          </button>
        </div>
      </div>
    );
  }

  const todayKey = getUtcDateKey();
  const claimedToday = streak?.lastClaimDate === todayKey;

  // Build 14-day UTC streak history strip
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - (13 - i));
    return d.toISOString().slice(0, 10);
  });
  const claimSet = new Set(streak?.claimHistory || []);

  const handleDailyCheckIn = async () => {
    if (claiming || claimedToday) return;
    setClaiming(true);
    try {
      const res = await claimDailyStreak(user.uid);
      if (res.alreadyClaimed) {
        showToast('Today’s daily streak reward was already claimed.', 'info');
      } else {
        showToast(
          `Checked in! +${SKILLCOIN_RULES.DAILY_STREAK_REWARD} SkillCoins added (Day ${res.currentStreak} streak).`,
          'success'
        );
      }
      await refreshUserData();
      await loadTransactions();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to claim daily streak.', 'error');
    } finally {
      setClaiming(false);
    }
  };

  const handleRewardedAdCheck = async () => {
    setCheckingAd(true);
    setAdStatusMsg(null);
    try {
      const res = await verifyRewardedAdCompletion();
      setAdStatusMsg(
        res.error ||
          'Rewarded-ad server-side verification (SSV) is not configured yet. No coins were awarded.'
      );
    } catch (err) {
      setAdStatusMsg(
        err instanceof Error ? err.message : 'Rewarded-ad verification is currently unavailable.'
      );
    } finally {
      setCheckingAd(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-8 lg:px-8">
      <div className="border-b border-[#E2D8C8] pb-5 sm:pb-6">
        <h1 className="font-serif-display text-2xl font-semibold text-[#231B15] sm:text-3xl">
          Wallet &amp; Daily Rewards
        </h1>
        <p className="mt-1 text-sm text-[#5E5044]">
          SkillCoins are reserved exclusively for purchasing paid courses (1–50 SC). Swaps and messages stay free.
        </p>
      </div>

      {/* Summary Row */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 sm:grid-cols-3 sm:gap-5">
        <div className="rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#847566]">Available Balance</span>
            <Coins className="h-4 w-4 text-[#8C6239]" />
          </div>
          <p className="font-mono-tabular mt-2.5 text-3xl font-semibold text-[#231B15] sm:mt-3 sm:text-4xl">
            {wallet?.balance ?? 0} <span className="text-base font-normal text-[#8C6239] sm:text-lg">SC</span>
          </p>
          <p className="font-mono-tabular mt-1.5 text-xs text-[#5E5044]">
            Earned {wallet?.totalEarned ?? 0} · Spent {wallet?.totalSpent ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#847566]">Daily Streak (UTC)</span>
            <Flame className="h-4 w-4 text-[#8C6239]" />
          </div>
          <p className="font-mono-tabular mt-2.5 text-3xl font-semibold text-[#231B15] sm:mt-3 sm:text-4xl">
            {streak?.currentStreak ?? 0}{' '}
            <span className="text-sm font-normal text-[#5E5044] sm:text-base">days</span>
          </p>
          <p className="font-mono-tabular mt-1.5 text-xs text-[#5E5044]">
            Longest: {streak?.longestStreak ?? 0} days · +{SKILLCOIN_RULES.DAILY_STREAK_REWARD} SC/day
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#847566]">League &amp; Standing</span>
            <Calendar className="h-4 w-4 text-[#4E5D42]" />
          </div>
          <p className="font-serif-display mt-2.5 text-2xl font-semibold text-[#231B15] sm:mt-3 sm:text-3xl">
            {profile?.league || 'Bronze'}
          </p>
          <p className="font-mono-tabular mt-1.5 text-xs text-[#5E5044]">
            {profile?.xp ?? 0} XP · {profile?.swapsCompleted ?? 0} completed swaps
          </p>
        </div>
      </div>

      {/* Daily Check-In + Rewarded Ad Verification */}
      <div className="mt-6 grid gap-5 sm:mt-8 sm:gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="font-serif-display text-xl font-semibold text-[#231B15]">
                Daily Check-In Calendar
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5E5044]">
                UTC day key: <span className="font-mono-tabular font-medium text-[#231B15]">{todayKey}</span> · Miss a day and streak resets to 1 on next check-in.
              </p>
            </div>
            <button
              type="button"
              disabled={claiming || claimedToday}
              onClick={handleDailyCheckIn}
              className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#231B15] px-4 py-2 text-xs font-medium text-white hover:bg-[#3A2E25] disabled:bg-[#E2D8C8] disabled:text-[#5E5044] sm:w-auto"
            >
              {claimedToday
                ? 'Claimed Today'
                : claiming
                ? 'Checking in...'
                : `Claim +${SKILLCOIN_RULES.DAILY_STREAK_REWARD} SC`}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2.5 sm:grid-cols-7">
            {last14Days.map((day) => {
              const hit = claimSet.has(day);
              const isToday = day === todayKey;
              return (
                <div
                  key={day}
                  className={`flex min-w-0 flex-col items-center justify-center rounded-xl border px-1.5 py-2.5 text-center ${
                    hit
                      ? 'border-[#4E5D42]/40 bg-[#F2F5EE] text-[#324028]'
                      : isToday
                      ? 'border-[#8C6239] bg-[#FAF7F2] text-[#231B15]'
                      : 'border-[#E2D8C8] bg-[#FAF7F2]/50 text-[#847566]'
                  }`}
                >
                  <span className="font-mono-tabular whitespace-nowrap text-xs font-semibold">
                    {day.slice(5)}
                  </span>
                  <span className="mt-1 whitespace-nowrap text-[11px] leading-none">
                    {hit ? 'Claimed' : isToday ? 'Today' : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-[#E2D8C8] bg-[#F3EDE2]/60 p-5 sm:p-6 lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-[#8C6239]">Optional Add-On · SSV Required</p>
            <h2 className="mt-1 font-serif-display text-xl font-semibold text-[#231B15]">
              Rewarded Ad Verification
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5E5044]">
              Rewarded video ads require a verified server-side callback (SSV) from an ad provider before SkillCoins can be credited. Clicking below checks verification status—no coins are forged on the client.
            </p>
          </div>

          <div className="mt-5">
            {adStatusMsg && (
              <div className="mb-3 rounded-lg border border-[#E2D8C8] bg-[#FFFDF9] p-3 text-xs leading-relaxed text-[#5E5044]">
                {adStatusMsg}
              </div>
            )}
            <button
              type="button"
              disabled={checkingAd}
              onClick={handleRewardedAdCheck}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#E2D8C8] bg-[#FFFDF9] px-4 py-2 text-xs font-medium text-[#231B15] hover:bg-[#F3EDE2] disabled:opacity-60 sm:w-auto"
            >
              <PlayCircle className="h-4 w-4 text-[#8C6239]" />
              {checkingAd ? 'Checking SSV status...' : 'Check Ad Provider Status'}
            </button>
          </div>
        </section>
      </div>

      {/* Wallet Ledger / Transaction History */}
      <section className="mt-6 rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-5 sm:mt-8 sm:p-6">
        <h2 className="font-serif-display text-xl font-semibold text-[#231B15]">
          Transaction Ledger
        </h2>
        {loadingTx ? (
          <p className="mt-4 text-xs text-[#847566]">Loading transaction history...</p>
        ) : transactions.length === 0 ? (
          <p className="mt-4 text-sm text-[#5E5044]">No wallet transactions recorded yet.</p>
        ) : (
          <>
            {/* Mobile Stacked Cards (avoids table clipping & narrow word wrap) */}
            <div className="mt-4 divide-y divide-[#E2D8C8]/70 sm:hidden">
              {transactions.map((tx) => (
                <div key={tx.id} className="space-y-1.5 py-3.5 first:pt-1 last:pb-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#8C6239]">
                      {formatTransactionType(tx.type)}
                    </span>
                    <span
                      className={`font-mono-tabular whitespace-nowrap text-sm font-semibold ${
                        tx.amount >= 0 ? 'text-[#4E5D42]' : 'text-[#A1452C]'
                      }`}
                    >
                      {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} SC
                    </span>
                  </div>
                  <p className="text-sm leading-snug text-[#231B15]">{tx.reason}</p>
                  <p className="font-mono-tabular text-xs text-[#847566]">
                    Balance after: {tx.balanceAfter} SC
                  </p>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="mt-4 hidden overflow-x-auto sm:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2D8C8] text-xs text-[#847566]">
                    <th className="whitespace-nowrap py-2.5 pr-4 font-medium">Type</th>
                    <th className="py-2.5 pr-4 font-medium">Details</th>
                    <th className="whitespace-nowrap py-2.5 pr-4 text-right font-medium">Amount</th>
                    <th className="whitespace-nowrap py-2.5 text-right font-medium">Balance After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D8C8]/60">
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="whitespace-nowrap py-3 pr-4 text-xs font-medium text-[#5E5044]">
                        {formatTransactionType(tx.type)}
                      </td>
                      <td className="py-3 pr-4 text-sm text-[#231B15]">{tx.reason}</td>
                      <td
                        className={`font-mono-tabular whitespace-nowrap py-3 pr-4 text-right text-sm font-semibold ${
                          tx.amount >= 0 ? 'text-[#4E5D42]' : 'text-[#A1452C]'
                        }`}
                      >
                        {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} SC
                      </td>
                      <td className="font-mono-tabular whitespace-nowrap py-3 text-right text-sm text-[#231B15]">
                        {tx.balanceAfter} SC
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
