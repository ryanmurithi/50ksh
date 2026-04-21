"use client";

import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import type { LeaderboardUser } from "@/app/types";
import { LeaderboardTable } from "@/app/components/leaderboard/LeaderboardTable";
import { UserRankCard } from "@/app/components/leaderboard/UserRankCard";

type Tab = "points" | "accuracy" | "streak";

export default function LeaderboardPage() {
  const [tab, setTab] = useState<Tab>("points");
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const path =
        tab === "points"
          ? "/api/leaderboard"
          : tab === "accuracy"
            ? "/api/leaderboard/accuracy"
            : "/api/leaderboard/streak";
      const res = await api.get(path);
      if (res.ok) {
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      } else {
        setUsers([]);
      }
      setLoading(false);
    })();
  }, [tab]);

  const top3 = users.slice(0, 3);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Leaderboard</h1>
      <div className="flex gap-2">
        {(["points", "accuracy", "streak"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
              tab === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            By {t}
          </button>
        ))}
      </div>

      {tab === "points" && top3.length >= 2 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {top3[1] && <UserRankCard user={top3[1]} rank={2} />}
          {top3[0] && <UserRankCard user={top3[0]} rank={1} />}
          {top3[2] && <UserRankCard user={top3[2]} rank={3} />}
        </div>
      )}

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      ) : (
        <LeaderboardTable users={users} sortBy={tab} />
      )}
    </div>
  );
}
