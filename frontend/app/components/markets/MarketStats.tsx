interface MarketStatsProps {
  totalStaked: number;
  predictorCount: number;
  closeDate: string;
  resolutionSource: string;
}

function formatCountdown(closeDate: string) {
  const end = new Date(closeDate).getTime();
  const now = Date.now();
  const diff = end - now;
  if (diff <= 0) return "Closed";
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h`;
  return "Soon";
}

export function MarketStats({
  totalStaked,
  predictorCount,
  closeDate,
  resolutionSource,
}: MarketStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <div className="rounded-lg border border-border bg-card p-3">
        <p className="text-xs text-muted-foreground">Total staked</p>
        <p className="font-semibold">{totalStaked.toLocaleString()} pts</p>
      </div>
      <div className="rounded-lg border border-border bg-card p-3">
        <p className="text-xs text-muted-foreground">Predictors</p>
        <p className="font-semibold">{predictorCount}</p>
      </div>
      <div className="rounded-lg border border-border bg-card p-3">
        <p className="text-xs text-muted-foreground">Closes in</p>
        <p className="font-semibold">{formatCountdown(closeDate)}</p>
      </div>
      <div className="rounded-lg border border-border bg-card p-3">
        <p className="text-xs text-muted-foreground">Resolution</p>
        <p className="font-semibold truncate" title={resolutionSource}>
          {resolutionSource}
        </p>
      </div>
    </div>
  );
}
