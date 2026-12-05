type StatsCardProps = {
  title: string;
  value: string;
  subtitle: string;
  trend?: "up" | "down" | "neutral";
};

export default function StatsCard({
  title,
  value,
  subtitle,
  trend = "neutral",
}: StatsCardProps) {
  const trendClass =
    trend === "up"
      ? "text-brand"
      : trend === "down"
        ? "text-warn"
        : "text-mute";

  return (
    <article className="rounded-2xl border border-line bg-surf p-5 shadow-sm">
      <p className="text-xs font-semiboldr text-mute">{title}</p>
      <p
        className="mt-2 text-3xl font-semibold text-[#1F2F27]"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {value}
      </p>
      <p className={`mt-2 text-sm ${trendClass}`}>{subtitle}</p>
    </article>
  );
}
