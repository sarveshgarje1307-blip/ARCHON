import { useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Cpu,
  Info,
  Loader2,
  Plus,
  ShieldAlert,
  Sparkles,
  Terminal,
} from "lucide-react";
import { SurfaceCard } from "../design-system/SurfaceCard";
import { CONSOLE_PROMPT_SUGGESTIONS } from "../modules/frontierDemoData";
import { useFrontier } from "../stores/useFrontierStore";

const SCOPES = [
  "System & Workspace",
  "Academic & Study",
  "Tasks & Planning",
  "Local Architecture",
];

export function ConsolePage() {
  const {
    activeConversationId,
    conversations,
    consoleEntries,
    consoleLoading,
    consoleError,
    intelligenceStatus,
    submitConsolePrompt,
    selectConversation,
    startNewConversation,
  } = useFrontier();

  const [prompt, setPrompt] = useState("");
  const [scope, setScope] = useState(SCOPES[0]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!prompt.trim() || consoleLoading) return;
    const text = prompt;
    setPrompt("");
    await submitConsolePrompt(text, scope);
  };

  const activeProvider = intelligenceStatus?.providers[0];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--archon-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[var(--archon-accent-blue)] uppercase">
            <Terminal aria-hidden="true" className="h-3.5 w-3.5" />
            CONSOLE • ARCHON CORE + ORACLE + NEXUS
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--archon-text-primary)]">
            Intelligence Command Console
          </h1>
          <p className="mt-1 text-sm text-[var(--archon-text-secondary)]">
            Connected to <code className="font-mono">/api/v1/intelligence</code>{" "}
            for SYNAPSE context tracking, ORACLE reasoning, and NEXUS routing.
          </p>
        </div>

        <button
          type="button"
          onClick={startNewConversation}
          disabled={consoleLoading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--archon-text-secondary)] hover:text-[var(--archon-text-primary)] disabled:opacity-50"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />
          New Session
        </button>
      </div>

      {/* Live Intelligence Subsystem & Provider Attribution Banner */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-[var(--archon-accent-cyan)]/30 bg-[var(--archon-accent-cyan-soft)] p-4 text-xs text-[var(--archon-text-secondary)]">
          <Info
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--archon-accent-cyan)]"
          />
          <div>
            <span className="font-semibold text-[var(--archon-text-primary)]">
              Provider Mode: Deterministic Development
            </span>
            <p className="mt-0.5 leading-relaxed">
              Active route:{" "}
              <code className="font-mono">
                {activeProvider?.provider_id ?? "local-deterministic"}
              </code>
              . Responses come from ARCHON&apos;s local deterministic test
              provider—not an external LLM.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-[var(--archon-border)] bg-[var(--archon-surface)] p-4 text-xs text-[var(--archon-text-secondary)]">
          <Cpu
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--archon-accent-blue)]"
          />
          <div className="min-w-0 flex-1">
            <span className="font-semibold text-[var(--archon-text-primary)]">
              Intelligence Subsystems
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-[10px]">
              {intelligenceStatus ? (
                Object.entries(intelligenceStatus.subsystems).map(
                  ([name, state]) => (
                    <span
                      key={name}
                      className="rounded border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-1.5 py-0.5 uppercase"
                    >
                      {name}: {state}
                    </span>
                  )
                )
              ) : (
                <span>Probing intelligence status...</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Persisted Conversation Selector */}
      {conversations.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] tracking-wider text-[var(--archon-text-muted)] uppercase">
            SYNAPSE Sessions:
          </span>
          {conversations.slice(0, 5).map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => void selectConversation(conv.id)}
              disabled={consoleLoading}
              className={`max-w-[220px] truncate rounded-lg border px-2.5 py-1 text-[11px] transition ${
                activeConversationId === conv.id
                  ? "border-[var(--archon-accent-blue)]/45 bg-[var(--archon-accent-blue-soft)] text-[var(--archon-accent-blue)]"
                  : "border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] text-[var(--archon-text-secondary)] hover:text-[var(--archon-text-primary)]"
              }`}
              title={`${conv.title} (${conv.message_count} messages)`}
            >
              {conv.title}
            </button>
          ))}
        </div>
      )}

      <SurfaceCard className="p-5 sm:p-6">
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] tracking-wider text-[var(--archon-text-muted)] uppercase">
              Context Scope:
            </span>
            {SCOPES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setScope(item)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  scope === item
                    ? "border-[var(--archon-accent-blue)]/40 bg-[var(--archon-accent-blue-soft)] text-[var(--archon-accent-blue)]"
                    : "border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] text-[var(--archon-text-secondary)] hover:text-[var(--archon-text-primary)]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={consoleLoading}
              placeholder={`Submit a command under "${scope}"...`}
              aria-label="Console command input"
              className="flex-1 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-4 py-3 text-sm text-[var(--archon-text-primary)] placeholder:text-[var(--archon-text-muted)] focus:border-[var(--archon-accent-blue)] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!prompt.trim() || consoleLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--archon-accent-blue)] px-5 py-3 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-45"
            >
              {consoleLoading ? (
                <>
                  <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                  Orchestrating...
                </>
              ) : (
                <>
                  Execute
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--archon-border)] pt-4">
          {CONSOLE_PROMPT_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={consoleLoading}
              onClick={() => void submitConsolePrompt(suggestion, scope)}
              className="rounded-lg border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-3 py-1.5 text-left text-xs text-[var(--archon-text-secondary)] transition hover:border-[var(--archon-accent-blue)]/40 hover:text-[var(--archon-text-primary)] disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </SurfaceCard>

      {consoleError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-500"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <span className="font-semibold">Intelligence Request Failed:</span>{" "}
            {consoleError}
          </div>
        </div>
      )}

      {/* Structured Conversation Log */}
      <div className="space-y-3" aria-live="polite">
        {consoleEntries.length === 0 && !consoleLoading ? (
          <SurfaceCard className="p-8 text-center">
            <Sparkles
              aria-hidden="true"
              className="mx-auto h-5 w-5 text-[var(--archon-accent-blue)]"
            />
            <h2 className="mt-3 text-sm font-medium text-[var(--archon-text-primary)]">
              ARCHON CORE Ready
            </h2>
            <p className="mt-1 text-xs text-[var(--archon-text-muted)]">
              Submit a prompt to route through SYNAPSE, ORACLE, and NEXUS.
              Responses are persisted locally in SQLite.
            </p>
          </SurfaceCard>
        ) : (
          consoleEntries.map((entry) => (
            <SurfaceCard
              key={entry.id}
              as="article"
              className={`p-4 sm:p-5 ${
                entry.role === "user"
                  ? "border-[var(--archon-accent-blue)]/25 bg-[var(--archon-surface-elevated)]"
                  : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-mono font-semibold tracking-wider text-[var(--archon-text-primary)] uppercase">
                  {entry.role === "user" ? "Operator" : "ARCHON CORE"}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {entry.role === "user" ? (
                    <span className="rounded border border-[var(--archon-border)] px-2 py-0.5 font-mono text-[10px] text-[var(--archon-text-muted)]">
                      {entry.scope}
                    </span>
                  ) : (
                    <>
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                          entry.isDeterministicDev
                            ? "border-[var(--archon-accent-cyan)]/35 bg-[var(--archon-accent-cyan-soft)] text-[var(--archon-accent-cyan)]"
                            : "border-[var(--archon-accent-blue)]/35 bg-[var(--archon-accent-blue-soft)] text-[var(--archon-accent-blue)]"
                        }`}
                      >
                        {entry.isDeterministicDev
                          ? `Deterministic Dev (${entry.providerId ?? "local-deterministic"})`
                          : `Live AI (${entry.providerId ?? "provider"})`}
                      </span>
                      {entry.oracle && (
                        <span className="rounded border border-[var(--archon-border)] px-2 py-0.5 font-mono text-[10px] text-[var(--archon-text-muted)]">
                          Intent: {entry.oracle.intent}
                        </span>
                      )}
                    </>
                  )}
                  <span className="font-mono text-[10px] text-[var(--archon-text-muted)]">
                    {entry.timestamp}
                  </span>
                </div>
              </div>

              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[var(--archon-text-secondary)]">
                {entry.content}
              </p>

              {entry.oracle && (
                <div className="mt-4 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-subtle)] p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--archon-text-primary)] uppercase">
                      ORACLE Reasoning Trace
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--archon-text-muted)]">
                      <ShieldAlert aria-hidden="true" className="h-3 w-3" />
                      Tool Execution: {entry.oracle.execution_allowed ? "Allowed" : "Disabled"}
                    </span>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <div>
                      <div className="font-mono text-[10px] text-[var(--archon-text-muted)] uppercase">
                        Plan Steps
                      </div>
                      <ul className="mt-1 space-y-1 text-[11px] text-[var(--archon-text-secondary)]">
                        {entry.oracle.plan_steps.map((s) => (
                          <li key={s.step_number}>
                            <span className="font-mono text-[10px] text-[var(--archon-accent-blue)]">
                              {s.step_number}. {s.stage}:
                            </span>{" "}
                            {s.description}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-mono text-[10px] text-[var(--archon-text-muted)] uppercase">
                        Reflection & Tools
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--archon-text-secondary)]">
                        Identified tools:{" "}
                        <span className="font-mono">
                          {entry.oracle.identified_tools.length > 0
                            ? entry.oracle.identified_tools.join(", ")
                            : "none"}
                        </span>
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--archon-text-muted)]">
                        Reliability: {entry.oracle.reflection.reliability_level} (
                        {Math.round(entry.oracle.reflection.completeness_score * 100)}
                        %)
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </SurfaceCard>
          ))
        )}
      </div>
    </div>
  );
}
