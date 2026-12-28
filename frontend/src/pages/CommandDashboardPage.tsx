import { lazy, Suspense, useEffect, useState } from "react";
import { domAnimation, LazyMotion, m } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  GraduationCap,
  History,
  Lightbulb,
  Plus,
} from "lucide-react";
import { DemoBadge } from "../design-system/DemoBadge";
import { SurfaceCard } from "../design-system/SurfaceCard";
import { SystemStatusPanel } from "../components/SystemStatusPanel";
import { ConsolePromptBar } from "../components/command/ConsolePromptBar";
import { LaunchpadBar } from "../components/launchpad/LaunchpadBar";
import type { SystemHealthState } from "../hooks/useSystemHealth";
import {
  DEMO_ACADEMIC_METRICS,
  DEMO_CHRONICLE_EVENTS,
  DEMO_DAILY_SCHEDULE,
  DEMO_INSIGHTS,
  DEMO_WEEKLY_FOCUS,
} from "../modules/frontierDemoData";
import { useFrontier } from "../stores/useFrontierStore";

const AcademicProductivityChart = lazy(
  () => import("../components/command/AcademicProductivityChart")
);

function getGreeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function CommandDashboardPage({
  healthState,
}: {
  healthState: SystemHealthState;
}) {
  const { tasks, toggleTask, addSessionTask, setActiveView } = useFrontier();
  const [now, setNow] = useState<Date>(() => new Date());
  const [newTaskTitle, setNewTaskTitle] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const greeting = getGreeting(now.getHours());
  const formattedDate = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const formattedTime = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  const liveHealthInsight = healthState.error
    ? {
        id: "insight-live-health",
        title: "Backend Connection Attention Required",
        summary: `Health probe could not reach the FastAPI core (${healthState.error}). Start Uvicorn on 127.0.0.1:8000 to restore live telemetry.`,
        source: "live" as const,
      }
    : {
        id: "insight-live-health",
        title: "Core Foundation Operational",
        summary: `FastAPI core and local SQLite storage are online${healthState.latencyMs !== null ? ` at ${healthState.latencyMs} ms response latency` : ""}. All private data remains local.`,
        source: "live" as const,
      };

  const handleAddTask = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newTaskTitle.trim()) return;
    addSessionTask(newTaskTitle);
    setNewTaskTitle("");
  };

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="space-y-6"
      >
        {/* Welcome & Live Date/Time Header */}
        <section
          aria-label="Command Welcome Header"
          className="flex flex-col justify-between gap-4 border-b border-[var(--archon-border)] pb-6 md:flex-row md:items-end"
        >
          <div className="space-y-1.5">
            <div className="font-mono text-[11px] tracking-[0.18em] text-[var(--archon-accent-cyan)] uppercase">
              {greeting} • Operator Workspace
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--archon-text-primary)] sm:text-3xl">
              Command Your{" "}
              <span className="text-[var(--archon-accent-blue)]">
                Digital World.
              </span>
            </h1>
            <p className="max-w-2xl text-sm text-[var(--archon-text-secondary)]">
              Unified operational overview for ARCHON. Live backend diagnostics
              appear alongside clearly labeled demonstration previews for
              upcoming modules.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end">
            <div className="font-mono text-xl font-semibold tracking-tight text-[var(--archon-text-primary)]">
              {formattedTime}
            </div>
            <div className="text-xs text-[var(--archon-text-muted)]">
              {formattedDate}
            </div>
          </div>
        </section>

        {/* Prominent AI Command Input */}
        <ConsolePromptBar />

        {/* LAUNCHPAD Quick Action Launcher */}
        <LaunchpadBar
          onRefreshHealth={healthState.refresh}
          isRefreshing={healthState.loading}
        />

        {/* Primary Grid: System Telemetry + Daily Overview / Tasks */}
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-6">
            <SystemStatusPanel healthState={healthState} />
          </div>

          {/* Daily Overview & Tasks Preview */}
          <SurfaceCard
            aria-label="Daily Overview and Tasks Preview"
            className="flex min-w-0 flex-col justify-between p-5 sm:p-6 xl:col-span-6"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--archon-border)] pb-4">
                <div className="flex items-center gap-2.5">
                  <CalendarClock
                    aria-hidden="true"
                    className="h-4 w-4 text-[var(--archon-accent-cyan)]"
                  />
                  <div>
                    <h2 className="text-xs font-semibold tracking-[0.14em] text-[var(--archon-text-primary)] uppercase">
                      Daily Overview & Tasks
                    </h2>
                    <p className="text-[11px] text-[var(--archon-text-muted)]">
                      {completedCount} of {tasks.length} sample items completed
                    </p>
                  </div>
                </div>
                <DemoBadge />
              </div>

              {/* Daily Schedule Strip */}
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {DEMO_DAILY_SCHEDULE.map((slot) => (
                  <div
                    key={slot.id}
                    className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-medium text-[var(--archon-accent-blue)]">
                        {slot.time}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--archon-text-muted)] uppercase">
                        {slot.status}
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs font-medium text-[var(--archon-text-primary)]">
                      {slot.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--archon-text-muted)]">
                      {slot.context}
                    </div>
                  </div>
                ))}
              </div>

              {/* Tasks Preview Checklist */}
              <ul className="mt-4 space-y-2" aria-label="Sample tasks list">
                {tasks.slice(0, 4).map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-3.5 py-2.5 text-left transition hover:border-[var(--archon-border-strong)]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {task.completed ? (
                          <CheckCircle2
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-[var(--archon-accent-cyan)]"
                          />
                        ) : (
                          <Circle
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-[var(--archon-text-muted)]"
                          />
                        )}
                        <span
                          className={`truncate text-xs font-medium ${
                            task.completed
                              ? "text-[var(--archon-text-muted)] line-through"
                              : "text-[var(--archon-text-primary)]"
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden rounded border border-[var(--archon-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--archon-text-muted)] sm:inline">
                          {task.category}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--archon-text-muted)]">
                          {task.dueLabel}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <form onSubmit={handleAddTask} className="mt-4 flex gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Stage a temporary session task..."
                aria-label="Add temporary session task"
                className="flex-1 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-subtle)] px-3 py-2 text-xs text-[var(--archon-text-primary)] placeholder:text-[var(--archon-text-muted)] focus:border-[var(--archon-accent-blue)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newTaskTitle.trim()}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--archon-text-primary)] transition hover:border-[var(--archon-accent-blue)]/40 disabled:opacity-45"
              >
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          </SurfaceCard>
        </div>

        {/* Secondary Grid: Academic & Productivity + Insights + Chronicle */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Academic & Productivity Overview */}
          <SurfaceCard
            aria-label="Academic and Productivity Overview"
            className="min-w-0 p-5 sm:p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--archon-border)] pb-4">
              <div className="flex items-center gap-2.5">
                <GraduationCap
                  aria-hidden="true"
                  className="h-4 w-4 text-[var(--archon-accent-blue)]"
                />
                <div>
                  <h2 className="text-xs font-semibold tracking-[0.14em] text-[var(--archon-text-primary)] uppercase">
                    Academic & Productivity
                  </h2>
                  <p className="text-[11px] text-[var(--archon-text-muted)]">
                    Weekly focus distribution
                  </p>
                </div>
              </div>
              <DemoBadge />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {DEMO_ACADEMIC_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3"
                >
                  <div className="text-[10px] text-[var(--archon-text-muted)]">
                    {metric.label}
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[var(--archon-text-primary)]">
                    {metric.value}
                  </div>
                  <div className="text-[10px] text-[var(--archon-accent-cyan)]">
                    {metric.delta}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 h-40 w-full rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-subtle)] p-3">
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center text-xs text-[var(--archon-text-muted)]">
                    Loading focus chart...
                  </div>
                }
              >
                <AcademicProductivityChart data={DEMO_WEEKLY_FOCUS} />
              </Suspense>
            </div>
          </SurfaceCard>

          {/* Insights & Recommendations */}
          <SurfaceCard
            aria-label="Insights and Recommendations"
            className="min-w-0 p-5 sm:p-6 lg:col-span-4"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--archon-border)] pb-4">
              <div className="flex items-center gap-2.5">
                <Lightbulb
                  aria-hidden="true"
                  className="h-4 w-4 text-[var(--archon-accent-cyan)]"
                />
                <h2 className="text-xs font-semibold tracking-[0.14em] text-[var(--archon-text-primary)] uppercase">
                  Insights & Signals
                </h2>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <article className="rounded-xl border border-[var(--archon-accent-cyan)]/25 bg-[var(--archon-accent-cyan-soft)] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--archon-text-primary)]">
                    {liveHealthInsight.title}
                  </h3>
                  <span className="rounded bg-[var(--archon-surface)] px-1.5 py-0.5 font-mono text-[9px] font-medium text-[var(--archon-accent-cyan)] uppercase">
                    Live
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--archon-text-secondary)]">
                  {liveHealthInsight.summary}
                </p>
              </article>

              {DEMO_INSIGHTS.map((insight) => (
                <article
                  key={insight.id}
                  className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-[var(--archon-text-primary)]">
                      {insight.title}
                    </h3>
                    <DemoBadge label="Demo" />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--archon-text-secondary)]">
                    {insight.summary}
                  </p>
                  {insight.actionLabel && insight.targetView && (
                    <button
                      type="button"
                      onClick={() => setActiveView(insight.targetView!)}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--archon-accent-blue)] hover:underline"
                    >
                      {insight.actionLabel}
                      <ArrowRight aria-hidden="true" className="h-3 w-3" />
                    </button>
                  )}
                </article>
              ))}
            </div>
          </SurfaceCard>

          {/* Recent Activity Timeline (CHRONICLE Preview) */}
          <SurfaceCard
            aria-label="CHRONICLE Activity Preview"
            className="flex min-w-0 flex-col justify-between p-5 sm:p-6 lg:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-[var(--archon-border)] pb-4">
                <div className="flex items-center gap-2">
                  <History
                    aria-hidden="true"
                    className="h-4 w-4 text-[var(--archon-accent-blue)]"
                  />
                  <h2 className="text-xs font-semibold tracking-[0.14em] text-[var(--archon-text-primary)] uppercase">
                    Chronicle
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView("chronicle")}
                  className="text-[11px] font-medium text-[var(--archon-accent-blue)] hover:underline"
                >
                  View all
                </button>
              </div>

              <ol className="mt-4 space-y-3.5">
                {healthState.lastChecked && (
                  <li className="relative border-l border-[var(--archon-accent-cyan)]/40 pl-3.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] text-[var(--archon-accent-cyan)]">
                        Live • {healthState.lastChecked.toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[var(--archon-text-primary)]">
                      {healthState.error
                        ? "Health Probe Failed"
                        : "Backend Health Verified"}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--archon-text-muted)]">
                      {healthState.error
                        ? healthState.error
                        : `SQLite connected (${healthState.latencyMs ?? 1} ms)`}
                    </p>
                  </li>
                )}

                {DEMO_CHRONICLE_EVENTS.map((event) => (
                  <li
                    key={event.id}
                    className="relative border-l border-[var(--archon-border-strong)] pl-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-[var(--archon-text-muted)]">
                        {event.timestamp}
                      </span>
                      <DemoBadge label="Demo" />
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[var(--archon-text-primary)]">
                      {event.title}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--archon-text-muted)]">
                      {event.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </SurfaceCard>
        </div>
      </m.div>
    </LazyMotion>
  );
}
