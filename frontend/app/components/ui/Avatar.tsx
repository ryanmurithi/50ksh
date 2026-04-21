export function Avatar({
  username,
  className = "",
}: {
  username: string;
  className?: string;
}) {
  const initial = (username[0] || "?").toUpperCase();
  const hue = username.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white ${className}`}
      style={{ backgroundColor: `hsl(${hue}, 60%, 45%)` }}
    >
      {initial}
    </div>
  );
}
