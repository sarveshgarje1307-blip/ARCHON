import { Moon, Sun } from "lucide-react";
import { useTheme } from "../stores/useThemeStore";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      title={`Switch to ${isDark ? "light" : "dark"} theme`}
      className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-3 text-xs font-medium text-[var(--archon-text-secondary)] transition hover:border-[var(--archon-border-strong)] hover:text-[var(--archon-text-primary)]"
    >
      {isDark ? (
        <Sun aria-hidden="true" className="h-3.5 w-3.5 text-[var(--archon-accent-cyan)]" />
      ) : (
        <Moon aria-hidden="true" className="h-3.5 w-3.5 text-[var(--archon-accent-blue)]" />
      )}
      <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
