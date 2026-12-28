import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CheckSquare,
  History,
  LayoutGrid,
  RefreshCw,
  Search,
  SlidersHorizontal,
  SunMoon,
  Terminal,
  X,
} from "lucide-react";
import { useFrontier } from "../../stores/useFrontierStore";
import { useTheme } from "../../stores/useThemeStore";

interface SeekerResult {
  id: string;
  title: string;
  category: "Navigation" | "Action" | "Task (Demo)";
  subtitle: string;
  icon: typeof Search;
  execute: () => void;
}

export function SeekerModal({
  onRefreshHealth,
}: {
  onRefreshHealth: () => Promise<void>;
}) {
  const {
    seekerOpen,
    setSeekerOpen,
    setActiveView,
    tasks,
    toggleTask,
    notifyToast,
  } = useFrontier();
  const { toggleTheme } = useTheme();

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (seekerOpen) {
      setQuery("");
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [seekerOpen]);

  const items = useMemo<SeekerResult[]>(() => {
    const base: SeekerResult[] = [
      {
        id: "nav-command",
        title: "Open COMMAND Dashboard",
        category: "Navigation",
        subtitle: "Main intelligence overview & live telemetry",
        icon: LayoutGrid,
        execute: () => setActiveView("command"),
      },
      {
        id: "nav-console",
        title: "Open CONSOLE",
        category: "Navigation",
        subtitle: "AI interaction interface preview",
        icon: Terminal,
        execute: () => setActiveView("console"),
      },
      {
        id: "nav-chronicle",
        title: "Open CHRONICLE",
        category: "Navigation",
        subtitle: "System & activity timeline",
        icon: History,
        execute: () => setActiveView("chronicle"),
      },
      {
        id: "nav-control",
        title: "Open CONTROL",
        category: "Navigation",
        subtitle: "Theme, profile & local environment settings",
        icon: SlidersHorizontal,
        execute: () => setActiveView("control"),
      },
      {
        id: "act-health",
        title: "Verify Backend Health Link",
        category: "Action",
        subtitle: "Probe GET /api/v1/system/health and SQLite status",
        icon: RefreshCw,
        execute: () => {
          void onRefreshHealth().then(() =>
            notifyToast("Backend health probe completed.")
          );
        },
      },
      {
        id: "act-theme",
        title: "Toggle Dark / Light Theme",
        category: "Action",
        subtitle: "Switch PRISM visual surface theme",
        icon: SunMoon,
        execute: () => {
          toggleTheme();
          notifyToast("Switched PRISM theme.");
        },
      },
    ];

    const taskResults: SeekerResult[] = tasks.map((task) => ({
      id: task.id,
      title: task.title,
      category: "Task (Demo)",
      subtitle: `${task.category} • ${task.dueLabel} • Click to toggle`,
      icon: CheckSquare,
      execute: () => {
        toggleTask(task.id);
        notifyToast(
          task.completed
            ? "Marked demo task as pending."
            : "Marked demo task as complete."
        );
      },
    }));

    return [...base, ...taskResults];
  }, [notifyToast, onRefreshHealth, setActiveView, tasks, toggleTask, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items;
    }
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!seekerOpen) {
    return null;
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev + 1) % filtered.length : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (event.key === "Enter" && filtered[selectedIndex]) {
      event.preventDefault();
      filtered[selectedIndex].execute();
      setSeekerOpen(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SEEKER Universal Search"
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
    >
      <div
        aria-hidden="true"
        onClick={() => setSeekerOpen(false)}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--archon-border-strong)] bg-[var(--archon-surface)] shadow-[var(--archon-shadow-elevated)]">
        <div className="flex items-center gap-3 border-b border-[var(--archon-border)] px-4 py-3.5">
          <Search
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-[var(--archon-accent-blue)]"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="SEEKER — Search views, actions, or demo tasks..."
            aria-label="Search ARCHON commands and items"
            className="w-full bg-transparent text-sm text-[var(--archon-text-primary)] placeholder:text-[var(--archon-text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSeekerOpen(false)}
            aria-label="Close search"
            className="rounded-lg border border-[var(--archon-border)] p-1 text-[var(--archon-text-muted)] hover:text-[var(--archon-text-primary)]"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[var(--archon-text-muted)]">
              No matching views, actions, or session items for "{query}".
            </div>
          ) : (
            <ul role="listbox" aria-label="Search results" className="space-y-1">
              {filtered.map((item, index) => {
                const Icon = item.icon;
                const selected = index === selectedIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => {
                        item.execute();
                        setSeekerOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        selected
                          ? "bg-[var(--archon-accent-blue-soft)] text-[var(--archon-text-primary)]"
                          : "text-[var(--archon-text-secondary)] hover:bg-[var(--archon-surface-subtle)]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon
                          aria-hidden="true"
                          className={`h-4 w-4 shrink-0 ${
                            selected
                              ? "text-[var(--archon-accent-blue)]"
                              : "text-[var(--archon-text-muted)]"
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-[var(--archon-text-primary)]">
                            {item.title}
                          </div>
                          <div className="truncate text-[11px] text-[var(--archon-text-muted)]">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded border border-[var(--archon-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--archon-text-muted)]">
                          {item.category}
                        </span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[var(--archon-text-muted)]"
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-4 py-2 text-[11px] text-[var(--archon-text-muted)]">
          <span>↑↓ Navigate • Enter Run • Esc Close</span>
          <span className="font-mono">SEEKER</span>
        </div>
      </div>
    </div>
  );
}
