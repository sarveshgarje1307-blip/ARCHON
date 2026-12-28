import { useMemo, useState } from "react";
import { History } from "lucide-react";
import { DemoBadge } from "../design-system/DemoBadge";
import { SurfaceCard } from "../design-system/SurfaceCard";
import type { SystemHealthState } from "../hooks/useSystemHealth";
import { DEMO_CHRONICLE_EVENTS } from "../modules/frontierDemoData";
import type { ChronicleEvent } from "../modules/frontierTypes";

type FilterCategory = "all" | "system" | "productivity" | "security";

export function ChroniclePage({
  healthState,
}: {
  healthState: SystemHealthState;
}) {
  const [filter, setFilter] = useState<FilterCategory>("all");

  const events = useMemo<ChronicleEvent[]>(() => {
    const liveEvents: ChronicleEvent[] = healthState.history
      .slice()
      .reverse()
      .map((point, idx) => ({
        id: `live-probe-${idx}-${point.sample}`,
        timestamp: `Live • ${point.sample}`,
        title: "System Health Probe Verified",
        detail: `GET /api/v1/system/health responded in ${point.latencyMs} ms with SQLite connected.`,
        category: "system",
        source: "live",
      }));

    if (healthState.error) {
      liveEvents.unshift({
        id: "live-probe-error",
        timestamp: `Live • ${healthState.lastChecked?.toLocaleTimeString() ?? "Now"}`,
        title: "Backend Connectivity Fault",
        detail: healthState.error,
        category: "system",
        source: "live",
      });
    }

    return [...liveEvents, ...DEMO_CHRONICLE_EVENTS];
  }, [healthState.error, healthState.history, healthState.lastChecked]);

  const filtered = useMemo(() => {
    if (filter === "all") return events;
    return events.filter((e) => e.category === filter);
  }, [events, filter]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--archon-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[var(--archon-accent-cyan)] uppercase">
            <History aria-hidden="true" className="h-3.5 w-3.5" />
            CHRONICLE • Activity Timeline
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--archon-text-primary)]">
            System & Workspace Events
          </h1>
          <p className="mt-1 text-sm text-[var(--archon-text-secondary)]">
            Combines real backend health probes from this session with clearly
            marked demonstration entries.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter timeline events">
          {(["all", "system", "productivity", "security"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-xl border px-3 py-1.5 font-mono text-[11px] uppercase transition ${
                filter === cat
                  ? "border-[var(--archon-accent-blue)]/40 bg-[var(--archon-accent-blue-soft)] text-[var(--archon-accent-blue)]"
                  : "border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] text-[var(--archon-text-secondary)] hover:text-[var(--archon-text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <SurfaceCard className="p-5 sm:p-6">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-[var(--archon-text-muted)]">
            No timeline events match the "{filter}" filter.
          </div>
        ) : (
          <ol className="space-y-4">
            {filtered.map((event) => (
              <li
                key={event.id}
                className={`border-l-2 pl-4 ${
                  event.source === "live"
                    ? "border-[var(--archon-accent-cyan)]"
                    : "border-[var(--archon-border-strong)]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[var(--archon-text-muted)]">
                    {event.timestamp}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-[var(--archon-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--archon-text-muted)] uppercase">
                      {event.category}
                    </span>
                    {event.source === "demo" ? (
                      <DemoBadge label="Demo" />
                    ) : (
                      <span className="rounded bg-[var(--archon-accent-cyan-soft)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--archon-accent-cyan)] uppercase">
                        Live
                      </span>
                    )}
                  </div>
                </div>
                <h2 className="mt-1 text-sm font-medium text-[var(--archon-text-primary)]">
                  {event.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--archon-text-secondary)]">
                  {event.detail}
                </p>
              </li>
            ))}
          </ol>
        )}
      </SurfaceCard>
    </div>
  );
}
