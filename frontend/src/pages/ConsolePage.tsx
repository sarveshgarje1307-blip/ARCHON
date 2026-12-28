import { useState } from "react";
import { ArrowUpRight, Info, RotateCcw, Sparkles, Terminal } from "lucide-react";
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
  const { consoleEntries, submitConsolePrompt, clearConsole } = useFrontier();
  const [prompt, setPrompt] = useState("");
  const [scope, setScope] = useState(SCOPES[0]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!prompt.trim()) return;
    submitConsolePrompt(prompt, scope);
    setPrompt("");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--archon-border)] pb-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[var(--archon-accent-blue)] uppercase">
            <Terminal aria-hidden="true" className="h-3.5 w-3.5" />
            CONSOLE • Intelligence Surface
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--archon-text-primary)]">
            Structured Command Interface
          </h1>
          <p className="mt-1 text-sm text-[var(--archon-text-secondary)]">
            Query live local system health directly or preview structured
            command flows prior to backend AI engine integration.
          </p>
        </div>

        {consoleEntries.length > 0 && (
          <button
            type="button"
            onClick={clearConsole}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--archon-text-secondary)] hover:text-[var(--archon-text-primary)]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            Clear Session
          </button>
        )}
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-[var(--archon-accent-cyan)]/30 bg-[var(--archon-accent-cyan-soft)] p-4 text-xs text-[var(--archon-text-secondary)]">
        <Info
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--archon-accent-cyan)]"
        />
        <div>
          <span className="font-semibold text-[var(--archon-text-primary)]">
            Engine Boundary Notice:
          </span>{" "}
          Provider-independent AI reasoning is scheduled for a future milestone.
          System health/architecture queries read live data from{" "}
          <code className="font-mono">/api/v1/system/health</code>; general
          prompts return an honest interface preview.
        </div>
      </div>

      <SurfaceCard className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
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
              placeholder={`Submit a command under "${scope}"...`}
              aria-label="Console command input"
              className="flex-1 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-4 py-3 text-sm text-[var(--archon-text-primary)] placeholder:text-[var(--archon-text-muted)] focus:border-[var(--archon-accent-blue)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!prompt.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--archon-accent-blue)] px-5 py-3 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-45"
            >
              Execute
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--archon-border)] pt-4">
          {CONSOLE_PROMPT_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => submitConsolePrompt(suggestion, scope)}
              className="rounded-lg border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-3 py-1.5 text-xs text-[var(--archon-text-secondary)] transition hover:border-[var(--archon-accent-blue)]/40 hover:text-[var(--archon-text-primary)]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </SurfaceCard>

      {/* Structured Response Log */}
      <div className="space-y-3">
        {consoleEntries.length === 0 ? (
          <SurfaceCard className="p-8 text-center">
            <Sparkles
              aria-hidden="true"
              className="mx-auto h-5 w-5 text-[var(--archon-accent-blue)]"
            />
            <h2 className="mt-3 text-sm font-medium text-[var(--archon-text-primary)]">
              Console Ready
            </h2>
            <p className="mt-1 text-xs text-[var(--archon-text-muted)]">
              Select a suggested prompt above or type your own query to inspect
              live health diagnostics or preview structured command output.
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
                  {entry.role === "user" ? "Operator" : "ARCHON"}
                </span>
                <div className="flex items-center gap-2">
                  <span className="rounded border border-[var(--archon-border)] px-2 py-0.5 font-mono text-[10px] text-[var(--archon-text-muted)]">
                    {entry.role === "user"
                      ? entry.scope
                      : entry.mode === "live-system"
                        ? "Live Diagnostic"
                        : "Interface Preview"}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--archon-text-muted)]">
                    {entry.timestamp}
                  </span>
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--archon-text-secondary)]">
                {entry.content}
              </p>
            </SurfaceCard>
          ))
        )}
      </div>
    </div>
  );
}
