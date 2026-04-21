"use client";

import { useEffect, useState } from "react";
import { api } from "./lib/api";
import type { Market } from "./types";
import { MarketGrid } from "./components/markets/MarketGrid";

const CATEGORIES = [
  "Politics",
  "Sports",
  "Entertainment",
  "Economy",
  "Tech",
  "Other",
];

export default function HomePage() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [trending, setTrending] = useState<Market[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [listRes, trendRes] = await Promise.all([
          api.get(
            `/api/markets?limit=12&${category ? `category=${encodeURIComponent(category)}` : ""}&${search ? `search=${encodeURIComponent(search)}` : ""}`
          ),
          api.get("/api/markets/trending"),
        ]);
        if (listRes.ok) {
          const data = await listRes.json();
          setMarkets(data.markets ?? []);
        }
        if (trendRes.ok) {
          const data = await trendRes.json();
          setTrending(Array.isArray(data) ? data : []);
        }
      } catch {
        setMarkets([]);
        setTrending([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [category, search]);

  const displayMarkets = search || category ? markets : trending.length ? trending : markets;

  return (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Kenya&apos;s Prediction Hub
        </h1>
        <p className="mt-2 text-muted-foreground">
          Predict outcomes. Stake virtual points. Climb the leaderboard.
        </p>
      </section>

      <section className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory((c) => (c === cat ? null : cat))}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              category === cat
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {cat}
          </button>
        ))}
      </section>

      <section>
        <input
          type="search"
          placeholder="Search markets..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md rounded-lg border border-border bg-card px-4 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </section>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-xl border border-border bg-card p-4"
            />
          ))}
        </div>
      ) : (
        <MarketGrid markets={displayMarkets} />
      )}

      {!loading && displayMarkets.length === 0 && (
        <p className="text-center text-muted-foreground">No markets found.</p>
      )}
    </div>
  );
}
