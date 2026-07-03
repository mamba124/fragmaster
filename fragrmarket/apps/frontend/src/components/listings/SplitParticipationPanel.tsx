"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { splitsApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import type { SplitParticipation, SplitState } from "@/types";

interface Props {
  listingId: string;
  sellerId: string;
  volumeTotalMl: number;
}

const MIN_BOTTLE_CLAIM_PCT = 0.30;

export function SplitParticipationPanel({ listingId, sellerId, volumeTotalMl }: Props) {
  const t = useT();
  const router = useRouter();
  const { user } = useAuthStore();
  const [state, setState] = useState<SplitState | null>(null);
  const [loading, setLoading] = useState(true);
  const [ml, setMl] = useState<string>("");
  const [ownAtomizer, setOwnAtomizer] = useState(false);
  const [claimMode, setClaimMode] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  const isSeller = user?.id === sellerId;
  const myParticipation: SplitParticipation | undefined = state?.participants.find((p) => p.userId === user?.id);
  const bottleKeeper: SplitParticipation | undefined = state?.participants.find((p) => p.claimsBottle);
  const minBottleClaimMl = Math.ceil(volumeTotalMl * MIN_BOTTLE_CLAIM_PCT);

  async function refresh() {
    const { data } = await splitsApi.byListing(listingId);
    setState(data);
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [listingId]);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { router.push("/login"); return; }
    const num = Number(ml);
    if (!num || num <= 0) return;

    if (claimMode && num < minBottleClaimMl) {
      setError(t("splitClaimMinError").replace("{min}", String(minBottleClaimMl)).replace("{total}", String(volumeTotalMl)));
      return;
    }

    setJoining(true);
    setError("");
    try {
      await splitsApi.join(listingId, num, ownAtomizer, claimMode);
      await refresh();
      setMl("");
      setOwnAtomizer(false);
      setClaimMode(false);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(typeof msg === "string" ? msg : t("splitJoinFailed"));
    } finally {
      setJoining(false);
    }
  }

  async function handleWithdraw(participationId: string) {
    if (!confirm(t("splitWithdrawConfirm"))) return;
    await splitsApi.withdraw(participationId);
    await refresh();
  }

  async function handleUnfreeze(participationId: string) {
    await splitsApi.unfreeze(participationId);
    await refresh();
  }

  if (loading) return <div className="flex justify-center py-6"><Spinner /></div>;
  if (!state) return null;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-bold text-gray-900">{t("splitParticipantsTitle")}</h3>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>{t("splitClaimed")}: <span className="font-semibold text-gray-900">{state.claimedMl} ml</span></span>
          <span className="text-gray-300">|</span>
          <span>{t("splitAvailable")}: <span className="font-semibold text-emerald-700">{state.availableMl} ml</span></span>
        </div>
      </div>

      {/* Bottle keeper highlight */}
      {bottleKeeper && (
        <div className="mb-3 rounded-lg bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 p-3 flex items-center gap-2 text-sm">
          <span className="text-xl">👑</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-amber-700 uppercase tracking-wide">{t("splitBottleClaimedBy")}</p>
            <Link href={`/users/${bottleKeeper.user.id}`} className="font-semibold text-amber-900 hover:underline">
              {bottleKeeper.user.profile?.displayName || bottleKeeper.user.username}
            </Link>
            <span className="ml-2 text-amber-700">· {bottleKeeper.ml} ml</span>
          </div>
        </div>
      )}

      {/* Participants list */}
      {state.participants.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">{t("splitNoParticipants")}</p>
      ) : (
        <div className="divide-y divide-gray-100 mb-4">
          {state.participants.map((p) => {
            const isMine = p.userId === user?.id;
            return (
              <div key={p.id} className="flex items-center gap-3 py-2">
                <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${p.claimsBottle ? "bg-amber-200 text-amber-800" : "bg-brand-100 text-brand-700"}`}>
                  {p.claimsBottle ? "👑" : (p.user.profile?.displayName || p.user.username).charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/users/${p.user.id}`} className="text-sm font-medium text-gray-900 hover:text-brand-600 truncate inline-block max-w-full">
                    {p.user.profile?.displayName || p.user.username}
                    {isMine && <span className="text-brand-600 text-xs ml-1">({t("splitYouJoined")})</span>}
                  </Link>
                  <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
                    <span className="font-semibold text-gray-700">{p.ml} ml</span>
                    {p.claimsBottle && (
                      <>
                        <span className="text-gray-400">·</span>
                        <span className="text-amber-700 font-medium">{t("splitBottleKeeper")}</span>
                      </>
                    )}
                    <span className="text-gray-400">·</span>
                    <span>{p.hasOwnAtomizer ? t("splitYouHaveAtomizer") : t("splitNoAtomizer")}</span>
                  </div>
                </div>
                <Badge variant={p.frozen ? "warning" : "success"}>
                  {p.frozen ? `❄ ${t("splitStatusFrozen")}` : `✓ ${t("splitStatusActive")}`}
                </Badge>
                {isMine && p.frozen && (
                  <Button size="sm" variant="ghost" onClick={() => handleWithdraw(p.id)}>×</Button>
                )}
                {isSeller && p.frozen && (
                  <Button size="sm" variant="outline" onClick={() => handleUnfreeze(p.id)}>{t("splitUnfreeze")}</Button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Join form or status */}
      {!isSeller && state.availableMl > 0 && (
        myParticipation ? (
          <div className={`rounded-lg p-3 text-sm ${myParticipation.frozen ? "bg-yellow-50 border border-yellow-200 text-yellow-800" : "bg-emerald-50 border border-emerald-200 text-emerald-800"}`}>
            <p className="font-medium mb-1">
              {t("splitYourShare")}: <span className="font-bold">{myParticipation.ml} ml</span>
              {myParticipation.claimsBottle && <span className="ml-2">👑 {t("splitBottleKeeper")}</span>}
            </p>
            {myParticipation.frozen && (
              <>
                <p>{t("splitFrozen")}</p>
                <Link href={`/messages/${sellerId}?listingId=${listingId}`} className="inline-block mt-2 text-yellow-900 underline font-medium">
                  {t("splitContactSeller")} →
                </Link>
              </>
            )}
          </div>
        ) : (
          <form onSubmit={handleJoin} className="mt-3 border-t border-gray-100 pt-4 space-y-3">
            <p className="text-sm font-semibold text-gray-800">{claimMode ? `👑 ${t("splitClaimBottle")}` : t("splitJoinTitle")}</p>

            {/* Toggle: claim bottle mode */}
            <label className={`flex items-start gap-2 cursor-pointer p-3 rounded-lg border transition ${claimMode ? "border-amber-300 bg-amber-50" : "border-gray-200 bg-gray-50 hover:border-amber-200"} ${bottleKeeper ? "opacity-50 cursor-not-allowed" : ""}`}>
              <input
                type="checkbox"
                checked={claimMode}
                disabled={!!bottleKeeper}
                onChange={(e) => { setClaimMode(e.target.checked); setError(""); }}
                className="accent-amber-600 mt-0.5"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">👑 {t("splitClaimMode")}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {t("splitClaimMinHint")} (≥ {minBottleClaimMl} ml)
                </p>
                {bottleKeeper && (
                  <p className="text-xs text-amber-700 mt-1">{t("splitBottleAlreadyClaimed")}</p>
                )}
              </div>
            </label>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="number"
                min={claimMode ? minBottleClaimMl : 1}
                max={state.availableMl}
                value={ml}
                onChange={(e) => setMl(e.target.value)}
                placeholder={claimMode ? `≥ ${minBottleClaimMl}` : t("splitMlPlaceholder")}
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
              <span className="text-sm text-gray-500 self-center px-1">/ {state.availableMl} ml</span>
            </div>

            <label className="flex items-center gap-2 cursor-pointer p-2 rounded border border-gray-200 bg-gray-50">
              <input
                type="checkbox"
                checked={ownAtomizer}
                onChange={(e) => setOwnAtomizer(e.target.checked)}
                className="accent-brand-600"
              />
              <span className="text-sm text-gray-700">{t("splitOwnAtomizer")}</span>
            </label>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <Button
              type="submit"
              loading={joining}
              disabled={!ml || Number(ml) <= 0 || Number(ml) > state.availableMl}
              className="w-full"
              variant={claimMode ? "primary" : "primary"}
            >
              {claimMode ? `👑 ${t("splitClaimBottle")}` : `❄ ${t("splitJoinButton")}`}
            </Button>
            {!user && <p className="text-xs text-gray-500 text-center">{t("splitNeedLogin")}</p>}
          </form>
        )
      )}
    </section>
  );
}
