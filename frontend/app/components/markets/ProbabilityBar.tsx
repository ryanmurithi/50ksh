"use client";

import { motion } from "framer-motion";

interface ProbabilityBarProps {
  yesPercent: number;
  noPercent: number;
  animated?: boolean;
}

export function ProbabilityBar({ yesPercent, noPercent, animated = true }: ProbabilityBarProps) {
  const yes = Math.min(100, Math.max(0, yesPercent));
  const no = Math.min(100, Math.max(0, noPercent));
  const total = yes + no || 1;
  const yesWidth = (yes / total) * 100;

  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-muted flex">
      {animated ? (
        <motion.div
          className="h-full rounded-l-full bg-yes"
          initial={{ width: 0 }}
          animate={{ width: `${yesWidth}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      ) : (
        <div
          className="h-full rounded-l-full bg-yes"
          style={{ width: `${yesWidth}%` }}
        />
      )}
      <div
        className="h-full bg-no flex-1 rounded-r-full"
        style={{ width: `${100 - yesWidth}%` }}
      />
    </div>
  );
}
