"use client";

import { useState } from "react";
import { api } from "@/app/lib/api";

const REACTIONS = ["🔥", "😂", "🎯", "💀", "👀"] as const;

interface ReactionPickerProps {
  commentId: string;
  reactions: { reactionType: string; userId?: string }[];
  onToggle: () => void;
}

export function ReactionPicker({
  commentId,
  reactions,
  onToggle,
}: ReactionPickerProps) {
  const [loading, setLoading] = useState(false);
  const counts = REACTIONS.map((r) => ({
    type: r,
    count: reactions.filter((x) => x.reactionType === r).length,
  }));

  async function handleClick(reactionType: string) {
    setLoading(true);
    try {
      const res = await api.post("/api/reactions", { commentId, reactionType });
      if (res.ok) onToggle();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-1">
      {counts.map(({ type, count }) => (
        <button
          key={type}
          type="button"
          disabled={loading}
          onClick={() => handleClick(type)}
          className="rounded px-2 py-0.5 text-sm hover:bg-muted disabled:opacity-50"
          title={type}
        >
          {type} {count > 0 && <span className="text-muted-foreground">{count}</span>}
        </button>
      ))}
    </div>
  );
}
