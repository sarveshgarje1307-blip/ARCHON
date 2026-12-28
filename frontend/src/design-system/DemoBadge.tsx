export function DemoBadge({ label = "Demo Data" }: { label?: string }) {
  return (
    <span
      title="Sample demonstration content — backend module not yet integrated"
      className="inline-flex items-center rounded-md border border-[var(--archon-border)] bg-[var(--archon-surface-subtle)] px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-[var(--archon-text-muted)] uppercase"
    >
      {label}
    </span>
  );
}
