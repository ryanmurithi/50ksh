"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/app/lib/api";
import type { Prediction } from "@/app/types";
import { Avatar } from "@/app/components/ui/Avatar";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface ProfileUser {
  id: string;
  username: string;
  points: number;
  accuracy: number;
  streak: number;
  createdAt: string;
  _count?: { predictions: number };
}

export default function ProfilePage() {
  const params = useParams();
  const username = params?.username as string;
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!username) return;
    (async () => {
      try {
        const [userRes, predRes] = await Promise.all([
          api.get(`/api/users/${encodeURIComponent(username)}`),
          api.get(`/api/users/${encodeURIComponent(username)}/predictions`),
        ]);
        if (userRes.ok) {
          const data = await userRes.json();
          setProfile({
            id: data.id,
            username: data.username,
            points: data.points,
            accuracy: data.accuracy,
            streak: data.streak,
            createdAt: data.createdAt,
            _count: { predictions: data.predictionCount ?? 0 },
          });
        } else {
          setProfile(null);
        }
        if (predRes.ok) {
          const data = await predRes.json();
          setPredictions(Array.isArray(data) ? data : []);
        } else {
          setPredictions([]);
        }
      } catch {
        setProfile(null);
        setPredictions([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [username]);

  const myPredictions = predictions;
  const chartData =
    myPredictions?.reduce(
      (acc, p) => {
        const date = new Date(p.createdAt).toLocaleDateString();
        const last = acc[acc.length - 1];
        if (last?.date === date) last.count += 1;
        else acc.push({ date, count: 1 });
        return acc;
      },
      [] as { date: string; count: number }[]
    ) ?? [];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">User not found.</p>
        <Link href="/leaderboard" className="mt-4 inline-block text-primary hover:underline">
          Browse leaderboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <Avatar username={profile.username} className="h-20 w-20 text-2xl" />
        <div>
          <h1 className="text-2xl font-bold">{profile.username}</h1>
          <p className="text-sm text-muted-foreground">
            Joined {new Date(profile.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Points</p>
          <p className="text-2xl font-bold">{profile.points.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Accuracy</p>
          <p className="text-2xl font-bold">{profile.accuracy.toFixed(1)}%</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Streak</p>
          <p className="text-2xl font-bold">{profile.streak} days</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Markets Predicted</p>
          <p className="text-2xl font-bold">{profile._count?.predictions ?? myPredictions?.length ?? 0}</p>
        </div>
      </div>

      {chartData.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="font-semibold mb-4">Activity</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="var(--primary)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-lg font-semibold mb-4">Prediction history</h2>
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Market</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Prediction</th>
                <th className="px-4 py-2 text-right text-sm font-medium text-muted-foreground">Staked</th>
                <th className="px-4 py-2 text-center text-sm font-medium text-muted-foreground">Outcome</th>
              </tr>
            </thead>
            <tbody>
              {myPredictions.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-2">
                    <Link
                      href={`/markets/${p.market?.id}`}
                      className="text-primary hover:underline truncate block max-w-[200px]"
                    >
                      {p.market?.title ?? "—"}
                    </Link>
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={
                        p.prediction === "YES"
                          ? "text-yes font-medium"
                          : "text-no font-medium"
                      }
                    >
                      {p.prediction}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right">{p.pointsStaked} pts</td>
                  <td className="px-4 py-2 text-center">
                    {p.market?.status === "RESOLVED" ? (
                      p.market.result === p.prediction ? (
                        <span className="text-yes">Win</span>
                      ) : (
                        <span className="text-no">Loss</span>
                      )
                    ) : (
                      <span className="text-muted-foreground">Pending</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(!myPredictions || myPredictions.length === 0) && (
          <p className="py-8 text-center text-muted-foreground">No predictions yet.</p>
        )}
      </div>
    </div>
  );
}
