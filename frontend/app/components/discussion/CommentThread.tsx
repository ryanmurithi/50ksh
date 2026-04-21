"use client";

import type { Comment } from "@/app/types";
import { CommentCard } from "./CommentCard";
import type { User } from "@/app/lib/auth";

interface CommentThreadProps {
  comments: Comment[];
  marketId: string;
  currentUser: User | null;
  onUpdate: () => void;
}

export function CommentThread({
  comments,
  marketId,
  currentUser,
  onUpdate,
}: CommentThreadProps) {
  if (comments.length === 0) {
    return (
      <p className="py-6 text-center text-muted-foreground">No comments yet. Be the first!</p>
    );
  }

  return (
    <div className="space-y-1">
      {comments.map((comment) => (
        <CommentCard
          key={comment.id}
          comment={comment}
          marketId={marketId}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  );
}
