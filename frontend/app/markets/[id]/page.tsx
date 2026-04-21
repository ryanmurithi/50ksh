"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/app/lib/api";
import { useAuth } from "@/app/lib/auth";
import type { Market, Comment } from "@/app/types";
import { ProbabilityBar } from "@/app/components/markets/ProbabilityBar";
import { MarketStats } from "@/app/components/markets/MarketStats";
import { PredictModal } from "@/app/components/markets/PredictModal";
import { CategoryBadge } from "@/app/components/ui/CategoryBadge";
import { CommentThread } from "@/app/components/discussion/CommentThread";
import { CommentInput } from "@/app/components/discussion/CommentInput";
import { useMarketSocket } from "@/app/lib/useMarketSocket";

export default function MarketPage() {
  const params = useParams();
  const id = params?.id as string;
  const { user, refreshUser } = useAuth();
  const [market, setMarket] = useState<Market | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [predictSide, setPredictSide] = useState<"YES" | "NO" | null>(null);
  const [stakePoints, setStakePoints] = useState(100);
  const [modalOpen, setModalOpen] = useState(false);
  const [placing, setPlacing] = useState(false);

  const { probability, isLive } = useMarketSocket(id, market?.probability);

  const prob = probability ?? market?.probability ?? { yes: 50, no: 50 };
  const totalPool = (market?.yesPoints ?? 0) + (market?.noPoints ?? 0);
  const maxStake = user?.points ?? 0;
  const winningSideAfter =
    predictSide === "YES"
      ? (market?.yesPoints ?? 0) + stakePoints
      : (market?.noPoints ?? 0) + stakePoints;
  const totalPoolAfter = totalPool + stakePoints;
  const potentialPayout =
    predictSide && winningSideAfter > 0
      ? Math.round((stakePoints / winningSideAfter) * totalPoolAfter)
      : stakePoints;

  const fetchMarket = useCallback(async () => {
    if (!id) return;
    const res = await api.get(`/api/markets/${id}`);
    if (res.ok) setMarket(await res.json());
  }, [id]);

  const fetchComments = useCallback(async () => {
    if (!id) return;
    const res = await api.get(`/api/comments/${id}`);
    if (res.ok) {
      const data = await res.json();
      setComments(data.comments ?? []);
    }
  }, [id]);

  useEffect(() => {
    (async () => {
      await Promise.all([fetchMarket(), fetchComments()]);
    })();
  }, [fetchMarket, fetchComments]);

  useEffect(() => {
    setLoading(false);
  }, [market]);

  const handleConfirmPredict = async () => {
    if (!predictSide || !user) return;
    setPlacing(true);
    try {
      const res = await api.post("/api/predictions", {
        marketId: id,
        prediction: predictSide,
        pointsStaked: stakePoints,
      });
      if (res.ok) {
        const data = await res.json();
        setMarket((m) =>
          m
            ? {
                ...m,
                yesPoints: data.probability
                  ? predictSide === "YES"
                    ? m.yesPoints + stakePoints
                    : m.yesPoints
                  : m.yesPoints,
                noPoints: data.probability
                  ? predictSide === "NO"
                    ? m.noPoints + stakePoints
                    : m.noPoints
                  : m.noPoints,
                probability: data.probability ?? m.probability,
              }
            : null
        );
        setModalOpen(false);
        setPredictSide(null);
        await refreshUser();
        await fetchMarket();
      }
    } finally {
      setPlacing(false);
    }
  };

  if (!market && !loading) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Market not found.</p>
        <Link href="/" className="mt-4 inline-block text-primary hover:underline">
          Back to markets
        </Link>
      </div>
    );
  }

  if (!market) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-48 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  const isOpen = market.status === "OPEN" && new Date(market.closeDate) > new Date();

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2">
        <Link href="/" className="text-muted-foreground hover:text-foreground">
          ← Markets
        </Link>
        {isLive && (
          <span className="rounded-full bg-yes/20 px-2 py-0.5 text-xs font-medium text-yes">
            Live
          </span>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">{market.title}</h1>
              <CategoryBadge category={market.category} />
            </div>
            <p className="mt-2 text-muted-foreground whitespace-pre-wrap">
              {market.description}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex justify-between text-sm font-medium mb-2">
              <span className="text-yes">YES {prob.yes}%</span>
              <span className="text-no">NO {prob.no}%</span>
            </div>
            <ProbabilityBar yesPercent={prob.yes} noPercent={prob.no} animated={true} />
          </div>

          <MarketStats
            totalStaked={market.yesPoints + market.noPoints}
            predictorCount={market.predictorCount ?? 0}
            closeDate={market.closeDate}
            resolutionSource={market.resolutionSource}
          />
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-20 rounded-xl border border-border bg-card p-4 space-y-4">
            <h3 className="font-semibold">Place prediction</h3>
            {!user ? (
              <p className="text-sm text-muted-foreground">
                <Link href="/auth/login" className="text-primary hover:underline">
                  Log in
                </Link>{" "}
                to predict.
              </p>
            ) : !isOpen ? (
              <p className="text-sm text-muted-foreground">This market is closed.</p>
            ) : (
              <>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPredictSide("YES");
                      setModalOpen(true);
                    }}
                    className="flex-1 rounded-lg bg-yes py-2.5 font-medium text-white hover:bg-yes/90"
                  >
                    YES
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPredictSide("NO");
                      setModalOpen(true);
                    }}
                    className="flex-1 rounded-lg bg-no py-2.5 font-medium text-white hover:bg-no/90"
                  >
                    NO
                  </button>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">
                    Points to stake (10 – {maxStake.toLocaleString()})
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={maxStake}
                    value={stakePoints}
                    onChange={(e) =>
                      setStakePoints(
                        Math.min(maxStake, Math.max(10, parseInt(e.target.value, 10) || 10))
                      )
                    }
                    className="w-full rounded border border-border bg-background px-3 py-2 text-foreground"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  You have {user.points.toLocaleString()} pts. Min: 10.
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <PredictModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        side={predictSide ?? "YES"}
        points={stakePoints}
        potentialPayout={potentialPayout}
        onConfirm={handleConfirmPredict}
        isLoading={placing}
      />

      {/* Discussion */}
      <section className="border-t border-border pt-8">
        <h2 className="text-xl font-semibold mb-4">Discussion</h2>
        {user && <CommentInput marketId={id} onPosted={fetchComments} />}
        <CommentThread comments={comments} marketId={id} currentUser={user} onUpdate={fetchComments} />
      </section>
    </div>
  );
}
