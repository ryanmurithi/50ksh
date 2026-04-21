"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Market } from "@/app/types";
import { ProbabilityBar } from "./ProbabilityBar";
import { CategoryBadge } from "../ui/CategoryBadge";

function formatCountdown(closeDate: string) {
  const end = new Date(closeDate).getTime();
  const now = Date.now();
  const diff = end - now;
  if (diff <= 0) return "Closed";
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  if (days > 0) return `Closes in ${days}d ${hours}h`;
  if (hours > 0) return `Closes in ${hours}h`;
  return "Closes soon";
}

interface MarketCardProps {
  market: Market;
  index?: number;
}

export function MarketCard({ market, index = 0 }: MarketCardProps) {
  const prob = market.probability ?? { yes: 50, no: 50 };
  const totalStaked = market.yesPoints + market.noPoints;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <Link href={`/markets/${market.id}`} className="block">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-semibold text-foreground line-clamp-2 flex-1">
            {market.title}
          </h2>
          <CategoryBadge category={market.category} />
        </div>
        <div className="mt-3">
          <ProbabilityBar yesPercent={prob.yes} noPercent={prob.no} />
          <div className="mt-1 flex justify-between text-sm">
            <span className="font-medium text-yes">YES {prob.yes}%</span>
            <span className="font-medium text-no">NO {prob.no}%</span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>{totalStaked.toLocaleString()} pts staked</span>
          <span>{market.commentCount ?? 0} comments</span>
          <span>{formatCountdown(market.closeDate)}</span>
        </div>
        <div className="mt-3">
          <span className="inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Predict
          </span>
        </div>
      </Link>
    </motion.article>
  );
}
