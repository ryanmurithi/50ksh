"use client";

import Link from "next/link";
import type { LeaderboardUser } from "@/app/types";
import { Avatar } from "../ui/Avatar";

const MEDALS = ["🥇", "🥈", "🥉"];

interface LeaderboardTableProps {
  users: LeaderboardUser[];
  sortBy: "points" | "accuracy" | "streak";
}

export function LeaderboardTable({ users, sortBy }: LeaderboardTableProps) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">#</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">User</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Points</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Accuracy</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Streak</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u, i) => (
            <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30">
              <td className="px-4 py-3 text-sm">
                {u.rank <= 3 ? MEDALS[u.rank - 1] : `#${u.rank}`}
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/profile/${u.username}`}
                  className="flex items-center gap-2 hover:text-primary"
                >
                  <Avatar username={u.username} className="h-8 w-8 text-xs" />
                  <span className="font-medium">{u.username}</span>
                </Link>
              </td>
              <td className="px-4 py-3 text-right font-medium">{u.points.toLocaleString()}</td>
              <td className="px-4 py-3 text-right">{u.accuracy.toFixed(1)}%</td>
              <td className="px-4 py-3 text-right">{u.streak} days</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
