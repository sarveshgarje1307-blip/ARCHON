import { lazy, Suspense } from "react";
import { Activity, Cpu, Database, RefreshCw, ShieldCheck } from "lucide-react";
import { SurfaceCard } from "../design-system/SurfaceCard";
import type { SystemHealthState } from "../hooks/useSystemHealth";

const TelemetryChart = lazy(() => import("./TelemetryChart"));

interface SystemStatusPanelProps {
  healthState: SystemHealthState;
}

export function SystemStatusPanel({ healthState }: SystemStatusPanelProps) {
  const { data, loading, error, lastChecked, latencyMs, history, refresh } =
    healthState;

  const backendOnline = Boolean(data && data.components.backend === "online");
  const databaseConnected = Boolean(
    data && data.components.database === "connected"
  );

  return (
    <SurfaceCard
      aria-label="System Diagnostics"
      aria-busy={loading}
      className="p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--archon-border)] pb-4">
        <div className="flex items-center gap-2.5">
          <Activity
            aria-hidden="true"
            className="h-4 w-4 text-[var(--archon-accent-blue)]"
          />
          <div>
            <h2 className="text-xs font-semibold tracking-[0.14em] text-[var(--archon-text-primary)] uppercase">
              System Operational Telemetry
            </h2>
            <p className="text-[11px] text-[var(--archon-text-muted)]">
              Live FastAPI & SQLite probe
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          aria-label="Verify backend health link"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--archon-text-secondary)] transition hover:border-[var(--archon-accent-blue)]/40 hover:text-[var(--archon-text-primary)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Verify Link
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500"
        >
          <span className="font-semibold">Backend Unreachable:</span> {error}
        </div>
      )}

      <div aria-live="polite" className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--archon-text-muted)]">
            <span>Backend Core</span>
            <Cpu
              aria-hidden="true"
              className="h-3.5 w-3.5 text-[var(--archon-accent-blue)]"
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-mono text-sm font-semibold text-[var(--archon-text-primary)]">
              {data ? data.components.backend : loading ? "checking" : "offline"}
            </span>
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                backendOnline ? "bg-[var(--archon-accent-cyan)]" : "bg-rose-500"
              }`}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--archon-text-muted)]">
            <span>SQLite Storage</span>
            <Database
              aria-hidden="true"
              className="h-3.5 w-3.5 text-[var(--archon-accent-cyan)]"
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-mono text-sm font-semibold text-[var(--archon-text-primary)]">
              {data
                ? data.components.database
                : loading
                  ? "checking"
                  : "disconnected"}
            </span>
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                databaseConnected
                  ? "bg-[var(--archon-accent-cyan)]"
                  : "bg-amber-500"
              }`}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--archon-text-muted)]">
            <span>System Release</span>
            <ShieldCheck
              aria-hidden="true"
              className="h-3.5 w-3.5 text-[var(--archon-accent-blue)]"
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-mono text-sm font-semibold text-[var(--archon-text-primary)]">
              v{data?.version ?? "0.1.0"}
            </span>
            <span className="font-mono text-xs text-[var(--archon-text-muted)]">
              {latencyMs !== null ? `${latencyMs} ms` : "—"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-subtle)] p-4">
        <div className="mb-2.5 flex items-center justify-between text-[11px]">
          <span className="text-[var(--archon-text-secondary)]">
            API Response Latency (ms)
          </span>
          <span className="font-mono text-[var(--archon-text-muted)]">
            {lastChecked
              ? `Last checked ${lastChecked.toLocaleTimeString()}`
              : "Awaiting probe"}
          </span>
        </div>

        <div className="h-24 w-full">
          {history.length > 0 ? (
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-xs text-[var(--archon-text-muted)]">
                  Loading telemetry chart...
                </div>
              }
            >
              <TelemetryChart data={history} />
            </Suspense>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-[var(--archon-text-muted)]">
              {loading
                ? "Probing health endpoint..."
                : "No latency telemetry recorded yet."}
            </div>
          )}
        </div>
      </div>
    </SurfaceCard>
  );
}
