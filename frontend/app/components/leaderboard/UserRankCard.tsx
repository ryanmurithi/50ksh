"use client";

import Link from "next/link";
import type { LeaderboardUser } from "@/app/types";
import { Avatar } from "../ui/Avatar";

const MEDALS = ["🥇", "🥈", "🥉"];

interface UserRankCardProps {
  user: LeaderboardUser;
  rank: number;
}

export function UserRankCard({ user, rank }: UserRankCardProps) {
  return (
    <Link
      href={`/profile/${user.username}`}
      className="block rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{rank <= 3 ? MEDALS[rank - 1] : `#${rank}`}</span>
        <Avatar username={user.username} className="h-12 w-12 text-lg" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold truncate">{user.username}</p>
          <p className="text-sm text-muted-foreground">
            {user.points.toLocaleString()} pts · {user.accuracy.toFixed(1)}% accuracy
          </p>
        </div>
      </div>
    </Link>
  );
}
