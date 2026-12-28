import type { ReactNode } from "react";
import { Bell, Menu, Search } from "lucide-react";
import { StatusBadge, type StatusTone } from "../design-system/StatusBadge";
import { ThemeToggle } from "../design-system/ThemeToggle";
import { BeaconPanel } from "../components/beacon/BeaconPanel";
import { CompassNav, COMPASS_ITEMS } from "../components/compass/CompassNav";
import { SeekerModal } from "../components/seeker/SeekerModal";
import { useFrontier } from "../stores/useFrontierStore";

interface FrontierShellProps {
  children: ReactNode;
  version: string;
  statusLabel: string;
  statusTone: StatusTone;
  onRefreshHealth: () => Promise<void>;
}

export function FrontierShell({
  children,
  version,
  statusLabel,
  statusTone,
  onRefreshHealth,
}: FrontierShellProps) {
  const {
    activeView,
    setSeekerOpen,
    beaconOpen,
    setBeaconOpen,
    setMobileNavOpen,
    unreadCount,
    toastMessage,
  } = useFrontier();

  const currentNav =
    COMPASS_ITEMS.find((item) => item.id === activeView) ?? COMPASS_ITEMS[0];

  return (
    <div className="relative flex min-h-screen overflow-x-clip bg-[var(--archon-canvas)] text-[var(--archon-text-primary)]">
      {/* Subtle ambient background grid & glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,var(--archon-glow-primary),transparent_55%),radial-gradient(ellipse_at_bottom_right,var(--archon-glow-secondary),transparent_50%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[linear-gradient(to_right,var(--archon-grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--archon-grid-line)_1px,transparent_1px)] bg-[size:48px_48px]"
      />

      <CompassNav version={version} />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--archon-border)] bg-[var(--archon-surface)]/85 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open COMPASS navigation drawer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] text-[var(--archon-text-secondary)] lg:hidden"
            >
              <Menu aria-hidden="true" className="h-4 w-4" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[var(--archon-text-primary)] uppercase">
                  {currentNav.label}
                </span>
                <span className="hidden text-xs text-[var(--archon-text-muted)] sm:inline">
                  • {currentNav.subtitle}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSeekerOpen(true)}
              aria-label="Open SEEKER universal search (Ctrl+K)"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] px-3 text-xs text-[var(--archon-text-secondary)] transition hover:border-[var(--archon-border-strong)] hover:text-[var(--archon-text-primary)]"
            >
              <Search aria-hidden="true" className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search ARCHON...</span>
              <kbd className="hidden rounded border border-[var(--archon-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--archon-text-muted)] sm:inline">
                Ctrl K
              </kbd>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setBeaconOpen(!beaconOpen)}
                aria-label="Toggle BEACON notifications"
                aria-expanded={beaconOpen}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] text-[var(--archon-text-secondary)] transition hover:border-[var(--archon-border-strong)] hover:text-[var(--archon-text-primary)]"
              >
                <Bell aria-hidden="true" className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--archon-accent-blue)]"
                  />
                )}
              </button>
              <BeaconPanel />
            </div>

            <ThemeToggle />

            <div className="hidden sm:block">
              <StatusBadge label={statusLabel} tone={statusTone} />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>

        <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-[var(--archon-border)] px-4 py-4 text-[11px] text-[var(--archon-text-muted)] sm:px-8">
          <span>ARCHON • FRONTIER Command Centre • Local-First</span>
          <span className="font-mono">Milestone 2 • v{version}</span>
        </footer>
      </div>

      <SeekerModal onRefreshHealth={onRefreshHealth} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-40 rounded-xl border border-[var(--archon-accent-blue)]/35 bg-[var(--archon-surface)] px-4 py-2.5 text-xs font-medium text-[var(--archon-text-primary)] shadow-[var(--archon-shadow-elevated)] lg:bottom-6"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
