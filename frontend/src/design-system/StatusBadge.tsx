export type StatusTone = "operational" | "degraded" | "offline" | "loading";

interface StatusBadgeProps {
  label: string;
  tone: StatusTone;
}

const TONE_STYLES: Record<StatusTone, { dot: string; badge: string; text: string }> = {
  operational: {
    dot: "bg-[var(--archon-accent-cyan)]",
    badge: "border-[var(--archon-accent-cyan)]/30 bg-[var(--archon-accent-cyan-soft)]",
    text: "text-[var(--archon-accent-cyan)]",
  },
  degraded: {
    dot: "bg-amber-500",
    badge: "border-amber-500/30 bg-amber-500/10",
    text: "text-amber-500",
  },
  offline: {
    dot: "bg-rose-500",
    badge: "border-rose-500/30 bg-rose-500/10",
    text: "text-rose-500",
  },
  loading: {
    dot: "bg-[var(--archon-accent-blue)] animate-pulse",
    badge: "border-[var(--archon-accent-blue)]/30 bg-[var(--archon-accent-blue-soft)]",
    text: "text-[var(--archon-accent-blue)]",
  },
};

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  const styles = TONE_STYLES[tone];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium tracking-wide uppercase ${styles.badge} ${styles.text}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {label}
    </span>
  );
}
