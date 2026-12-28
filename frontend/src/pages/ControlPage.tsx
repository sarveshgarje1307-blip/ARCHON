import { Database, Lock, Monitor, SlidersHorizontal, User } from "lucide-react";
import { DemoBadge } from "../design-system/DemoBadge";
import { SurfaceCard } from "../design-system/SurfaceCard";
import { ThemeToggle } from "../design-system/ThemeToggle";
import type { SystemHealthState } from "../hooks/useSystemHealth";
import { useTheme } from "../stores/useThemeStore";

export function ControlPage({
  healthState,
}: {
  healthState: SystemHealthState;
}) {
  const { theme } = useTheme();
  const { data } = healthState;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-[var(--archon-border)] pb-5">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[var(--archon-accent-blue)] uppercase">
          <SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" />
          CONTROL • Settings & Profile
        </div>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--archon-text-primary)]">
          Workspace Preferences & Posture
        </h1>
        <p className="mt-1 text-sm text-[var(--archon-text-secondary)]">
          Configure PRISM appearance and review ARCHON's local-first runtime
          guarantees.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* PRISM Appearance */}
        <SurfaceCard className="p-5 sm:p-6">
          <div className="flex items-center gap-2.5 border-b border-[var(--archon-border)] pb-3.5">
            <Monitor
              aria-hidden="true"
              className="h-4 w-4 text-[var(--archon-accent-blue)]"
            />
            <h2 className="text-xs font-semibold tracking-[0.14em] text-[var(--archon-text-primary)] uppercase">
              PRISM Appearance
            </h2>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[var(--archon-text-primary)]">
                Interface Theme
              </div>
              <p className="mt-0.5 text-xs text-[var(--archon-text-muted)]">
                Active mode:{" "}
                <span className="font-mono uppercase">{theme}</span> (persisted
                locally)
              </p>
            </div>
            <ThemeToggle />
          </div>
        </SurfaceCard>

        {/* Operator Profile Preview */}
        <SurfaceCard className="p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[var(--archon-border)] pb-3.5">
            <div className="flex items-center gap-2.5">
              <User
                aria-hidden="true"
                className="h-4 w-4 text-[var(--archon-accent-cyan)]"
              />
              <h2 className="text-xs font-semibold tracking-[0.14em] text-[var(--archon-text-primary)] uppercase">
                Operator Profile
              </h2>
            </div>
            <DemoBadge label="Demo Profile" />
          </div>

          <div className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--archon-text-muted)]">Role</span>
              <span className="font-medium text-[var(--archon-text-primary)]">
                Local System Operator
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--archon-text-muted)]">Workspace</span>
              <span className="font-mono text-[var(--archon-text-secondary)]">
                ARCHON Modular Monolith
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--archon-text-muted)]">
                Persistence
              </span>
              <span className="text-[var(--archon-text-secondary)]">
                Pending Milestone 3 Auth/Profile
              </span>
            </div>
          </div>
        </SurfaceCard>

        {/* Local-First Security & Runtime */}
        <SurfaceCard className="p-5 sm:p-6 md:col-span-2">
          <div className="flex items-center gap-2.5 border-b border-[var(--archon-border)] pb-3.5">
            <Lock
              aria-hidden="true"
              className="h-4 w-4 text-[var(--archon-accent-cyan)]"
            />
            <h2 className="text-xs font-semibold tracking-[0.14em] text-[var(--archon-text-primary)] uppercase">
              Local-First Security & Environment
            </h2>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3.5">
              <div className="text-[11px] text-[var(--archon-text-muted)]">
                Network Scope
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[var(--archon-text-primary)]">
                127.0.0.1 (Localhost Only)
              </div>
            </div>
            <div className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--archon-text-muted)]">
                <Database aria-hidden="true" className="h-3 w-3" />
                Database Status
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[var(--archon-text-primary)]">
                {data?.components.database ?? "checking"} (SQLite)
              </div>
            </div>
            <div className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3.5">
              <div className="text-[11px] text-[var(--archon-text-muted)]">
                External Telemetry / CDNs
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[var(--archon-accent-cyan)]">
                Disabled
              </div>
            </div>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}
