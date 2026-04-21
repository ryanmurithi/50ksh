"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/app/lib/api";

interface MarketRow {
  id: string;
  title: string;
  status: string;
  yesPoints: number;
  noPoints: number;
  _count: { predictions: number; comments: number };
}

export function MarketManager({ refreshKey = 0 }: { refreshKey?: number }) {
  const [markets, setMarkets] = useState<MarketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolveModal, setResolveModal] = useState<{ id: string; title: string } | null>(null);
  const [resolveResult, setResolveResult] = useState<"YES" | "NO" | null>(null);

  const fetchMarkets = async () => {
    const res = await api.get("/api/admin/markets");
    if (res.ok) {
      const data = await res.json();
      setMarkets(Array.isArray(data) ? data : []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMarkets();
  }, [refreshKey]);

  async function handleResolve() {
    if (!resolveModal || !resolveResult) return;
    setResolvingId(resolveModal.id);
    try {
      const res = await api.post(`/api/markets/${resolveModal.id}/resolve`, {
        result: resolveResult,
      });
      if (res.ok) {
        setResolveModal(null);
        setResolveResult(null);
        await fetchMarkets();
      }
    } finally {
      setResolvingId(null);
    }
  }

  if (loading) {
    return <div className="h-48 animate-pulse rounded-xl bg-muted" />;
  }

  return (
    <>
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <h2 className="p-4 font-semibold">All markets</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-2 text-left text-sm font-medium">Title</th>
                <th className="px-4 py-2 text-left text-sm font-medium">Status</th>
                <th className="px-4 py-2 text-right text-sm font-medium">Staked</th>
                <th className="px-4 py-2 text-right text-sm font-medium">Predictions</th>
                <th className="px-4 py-2 text-right text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {markets.map((m) => (
                <tr key={m.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-2">
                    <Link href={`/markets/${m.id}`} className="text-primary hover:underline max-w-[200px] truncate block">
                      {m.title}
                    </Link>
                  </td>
                  <td className="px-4 py-2">{m.status}</td>
                  <td className="px-4 py-2 text-right">{(m.yesPoints + m.noPoints).toLocaleString()}</td>
                  <td className="px-4 py-2 text-right">{m._count?.predictions ?? 0}</td>
                  <td className="px-4 py-2 text-right">
                    {m.status === "OPEN" && (
                      <button
                        type="button"
                        onClick={() => setResolveModal({ id: m.id, title: m.title })}
                        className="text-sm text-primary hover:underline"
                      >
                        Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {resolveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6">
            <h3 className="font-semibold">Resolve: {resolveModal.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">Choose outcome</p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setResolveResult("YES")}
                className={`flex-1 rounded-lg py-2 font-medium ${
                  resolveResult === "YES" ? "bg-yes text-white" : "bg-muted text-muted-foreground"
                }`}
              >
                YES
              </button>
              <button
                type="button"
                onClick={() => setResolveResult("NO")}
                className={`flex-1 rounded-lg py-2 font-medium ${
                  resolveResult === "NO" ? "bg-no text-white" : "bg-muted text-muted-foreground"
                }`}
              >
                NO
              </button>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setResolveModal(null);
                  setResolveResult(null);
                }}
                className="flex-1 rounded-lg border border-border py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResolve}
                disabled={!resolveResult || resolvingId !== null}
                className="flex-1 rounded-lg bg-primary py-2 text-primary-foreground disabled:opacity-50"
              >
                {resolvingId ? "Resolving…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
