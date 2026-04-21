"use client";

import { useState } from "react";
import { api } from "@/app/lib/api";

interface CommentInputProps {
  marketId: string;
  parentId?: string | null;
  onPosted: () => void;
  onCancel?: () => void;
}

export function CommentInput({
  marketId,
  parentId,
  onPosted,
  onCancel,
}: CommentInputProps) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    try {
      const res = await api.post("/api/comments", {
        marketId,
        content: content.trim(),
        imageUrl: imageUrl || undefined,
        parentId: parentId || undefined,
      });
      if (res.ok) {
        setContent("");
        setImageUrl(null);
        onPosted();
        onCancel?.();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={parentId ? "Write a reply..." : "Add a comment..."}
        rows={3}
        className="w-full rounded-lg border border-border bg-card px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
      />
      {imageUrl && (
        <div className="relative inline-block">
          <img
            src={imageUrl}
            alt="Upload"
            className="max-h-32 rounded object-cover"
          />
          <button
            type="button"
            onClick={() => setImageUrl(null)}
            className="absolute top-1 right-1 rounded bg-foreground/80 px-2 py-0.5 text-xs text-background"
          >
            Remove
          </button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <input
          type="url"
          placeholder="Image URL (optional)"
          value={imageUrl ?? ""}
          onChange={(e) => setImageUrl(e.target.value || null)}
          className="flex-1 rounded border border-border bg-card px-2 py-1 text-sm"
        />
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-border px-3 py-1 text-sm"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="rounded bg-primary px-3 py-1 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {loading ? "Posting…" : parentId ? "Reply" : "Comment"}
        </button>
      </div>
    </form>
  );
}
