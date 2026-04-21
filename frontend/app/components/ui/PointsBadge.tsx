export function PointsBadge({ points }: { points: number }) {
  return (
    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-medium text-primary">
      {points.toLocaleString()} pts
    </span>
  );
}
