"use client";

import { useEffect } from "react";

interface PredictModalProps {
  isOpen: boolean;
  onClose: () => void;
  side: "YES" | "NO";
  points: number;
  potentialPayout: number;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function PredictModal({
  isOpen,
  onClose,
  side,
  points,
  potentialPayout,
  onConfirm,
  isLoading = false,
}: PredictModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-foreground/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
        <h3 className="text-lg font-semibold">Confirm prediction</h3>
        <p className="mt-2 text-muted-foreground">
          You are staking <strong>{points.toLocaleString()} pts</strong> on{" "}
          <strong className={side === "YES" ? "text-yes" : "text-no"}>{side}</strong>.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          If you win, you could receive ~{potentialPayout.toLocaleString()} pts (share of pool).
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-border bg-background py-2 font-medium hover:bg-muted"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 rounded-lg py-2 font-medium text-white ${
              side === "YES"
                ? "bg-yes hover:bg-yes/90"
                : "bg-no hover:bg-no/90"
            } disabled:opacity-50`}
          >
            {isLoading ? "Placing…" : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
