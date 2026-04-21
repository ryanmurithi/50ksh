"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/lib/auth";
import { api } from "@/app/lib/api";
import { CreateMarketForm } from "@/app/components/admin/CreateMarketForm";
import { MarketManager } from "@/app/components/admin/MarketManager";
import { UserManager } from "@/app/components/admin/UserManager";

type AdminTab = "markets" | "users" | "stats";

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("markets");
  const [marketRefresh, setMarketRefresh] = useState(0);
  const [stats, setStats] = useState<{
    userCount?: number;
    marketCount?: number;
    openMarkets?: number;
    totalPredictions?: number;
  } | null>(null);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "ADMIN")) {
      router.replace("/auth/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    (async () => {
      const res = await api.get("/api/admin/stats");
      if (res.ok) setStats(await res.json());
    })();
  }, [user]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (user.role !== "ADMIN") {
    return null;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <nav className="flex gap-2 border-b border-border pb-2">
        {(["markets", "users", "stats"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
              tab === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      {tab === "markets" && (
        <>
          <CreateMarketForm onCreated={() => setMarketRefresh((r) => r + 1)} />
          <MarketManager refreshKey={marketRefresh} />
        </>
      )}
      {tab === "users" && <UserManager />}
      {tab === "stats" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">Total users</p>
            <p className="text-2xl font-bold">{stats?.userCount ?? "—"}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">Total markets</p>
            <p className="text-2xl font-bold">{stats?.marketCount ?? "—"}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">Open markets</p>
            <p className="text-2xl font-bold">{stats?.openMarkets ?? "—"}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">Total predictions</p>
            <p className="text-2xl font-bold">{stats?.totalPredictions ?? "—"}</p>
          </div>
        </div>
      )}
    </div>
  );
}
