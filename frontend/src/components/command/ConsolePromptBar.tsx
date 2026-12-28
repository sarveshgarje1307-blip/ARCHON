import { useState } from "react";
import { ArrowUpRight, Loader2, Sparkles } from "lucide-react";
import { SurfaceCard } from "../../design-system/SurfaceCard";
import { CONSOLE_PROMPT_SUGGESTIONS } from "../../modules/frontierDemoData";
import { useFrontier } from "../../stores/useFrontierStore";

export function ConsolePromptBar() {
  const { submitConsolePrompt, setActiveView, consoleLoading } = useFrontier();
  const [input, setInput] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || consoleLoading) {
      return;
    }
    setInput("");
    setActiveView("console");
    await submitConsolePrompt(trimmed, "COMMAND Quick Prompt");
  };

  return (
    <SurfaceCard aria-label="CONSOLE Command Prompt" className="p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles
            aria-hidden="true"
            className="h-4 w-4 text-[var(--archon-accent-blue)]"
          />
          <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-[var(--archon-text-secondary)] uppercase">
            Console • ARCHON CORE Interface
          </span>
        </div>
        <span className="rounded-md border border-[var(--archon-border)] bg-[var(--archon-surface-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--archon-text-muted)]">
          Local Deterministic Dev Provider
        </span>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-2.5 sm:flex-row">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={consoleLoading}
          placeholder="Submit a request to ARCHON CORE (ORACLE + NEXUS + SYNAPSE)..."
          aria-label="Enter a command or query for ARCHON Console"
          className="flex-1 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-4 py-3 text-sm text-[var(--archon-text-primary)] placeholder:text-[var(--archon-text-muted)] focus:border-[var(--archon-accent-blue)] focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!input.trim() || consoleLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--archon-accent-blue)] px-5 py-3 text-xs font-semibold tracking-wide text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {consoleLoading ? (
            <>
              <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              Send to Console
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {CONSOLE_PROMPT_SUGGESTIONS.slice(0, 3).map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={consoleLoading}
            onClick={() => {
              setActiveView("console");
              void submitConsolePrompt(suggestion, "COMMAND Quick Prompt");
            }}
            className="rounded-lg border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-2.5 py-1 text-left text-[11px] text-[var(--archon-text-secondary)] transition hover:border-[var(--archon-accent-blue)]/40 hover:text-[var(--archon-text-primary)] disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </SurfaceCard>
  );
}
