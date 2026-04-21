"use client";

import { useState } from "react";
import Link from "next/link";
import type { Comment } from "@/app/types";
import { Avatar } from "../ui/Avatar";
import { ReactionPicker } from "./ReactionPicker";
import { CommentInput } from "./CommentInput";
import { useAuth } from "@/app/lib/auth";
import { api } from "@/app/lib/api";

interface CommentCardProps {
  comment: Comment;
  marketId: string;
  onUpdate: () => void;
  isReply?: boolean;
}

export function CommentCard({
  comment,
  marketId,
  onUpdate,
  isReply = false,
}: CommentCardProps) {
  const [showReply, setShowReply] = useState(false);
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const isOwner = user?.id === comment.userId;

  async function handleDelete() {
    if (!confirm("Delete this comment?")) return;
    const res = await api.delete(`/api/comments/${comment.id}`);
    if (res.ok) onUpdate();
  }

  const reactions = comment.reactions ?? [];
  const replyCount = comment.replies?.length ?? 0;

  return (
    <div className={isReply ? "ml-6 mt-2 border-l-2 border-border pl-4" : ""}>
      <div className="flex gap-3 py-3">
        <Avatar username={comment.user.username} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href={`/profile/${comment.user.username}`}
              className="font-medium text-foreground hover:underline"
            >
              {comment.user.username}
            </Link>
            <span className="text-xs text-muted-foreground">
              {new Date(comment.createdAt).toLocaleString()}
            </span>
            {(isAdmin || isOwner) && (
              <button
                type="button"
                onClick={handleDelete}
                className="text-xs text-no hover:underline"
              >
                Delete
              </button>
            )}
          </div>
          <p className="mt-1 whitespace-pre-wrap text-foreground">{comment.content}</p>
          {comment.imageUrl && (
            <img
              src={comment.imageUrl}
              alt=""
              className="mt-2 max-h-48 rounded object-cover"
            />
          )}
          <div className="mt-2 flex items-center gap-3">
            <ReactionPicker
              commentId={comment.id}
              reactions={reactions}
              onToggle={onUpdate}
            />
            {user && !isReply && (
              <button
                type="button"
                onClick={() => setShowReply((s) => !s)}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Reply
              </button>
            )}
          </div>
          {showReply && user && (
            <div className="mt-3">
              <CommentInput
                marketId={marketId}
                parentId={comment.id}
                onPosted={onUpdate}
                onCancel={() => setShowReply(false)}
              />
            </div>
          )}
          {replyCount > 0 && (
            <div className="mt-3 space-y-1">
              {comment.replies?.map((reply) => (
                <CommentCard
                  key={reply.id}
                  comment={reply}
                  marketId={marketId}
                  onUpdate={onUpdate}
                  isReply
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
