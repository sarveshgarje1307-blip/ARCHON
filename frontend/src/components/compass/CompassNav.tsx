import {
  History,
  LayoutGrid,
  SlidersHorizontal,
  Terminal,
  X,
} from "lucide-react";
import type { FrontierView } from "../../modules/frontierTypes";
import { useFrontier } from "../../stores/useFrontierStore";

interface NavItem {
  id: FrontierView;
  label: string;
  subtitle: string;
  icon: typeof LayoutGrid;
}

export const COMPASS_ITEMS: NavItem[] = [
  {
    id: "command",
    label: "COMMAND",
    subtitle: "Overview & Telemetry",
    icon: LayoutGrid,
  },
  {
    id: "console",
    label: "CONSOLE",
    subtitle: "ARCHON CORE Interface",
    icon: Terminal,
  },
  {
    id: "chronicle",
    label: "CHRONICLE",
    subtitle: "Activity Timeline",
    icon: History,
  },
  {
    id: "control",
    label: "CONTROL",
    subtitle: "Settings & Profile",
    icon: SlidersHorizontal,
  },
];

function BrandHeader({ version }: { version: string }) {
  return (
    <div className="flex items-center gap-3 px-2">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--archon-accent-blue)]/35 bg-[var(--archon-accent-blue-soft)]">
        <span className="font-mono text-sm font-semibold tracking-wider text-[var(--archon-accent-blue)]">
          A
        </span>
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-[0.22em] text-[var(--archon-text-primary)] uppercase">
            ARCHON
          </span>
          <span className="rounded border border-[var(--archon-border)] bg-[var(--archon-surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--archon-text-muted)]">
            v{version}
          </span>
        </div>
        <p className="truncate text-[11px] text-[var(--archon-text-muted)]">
          FRONTIER Shell
        </p>
      </div>
    </div>
  );
}

export function CompassNav({ version }: { version: string }) {
  const { activeView, setActiveView, mobileNavOpen, setMobileNavOpen } =
    useFrontier();

  const renderLinks = () => (
    <nav aria-label="COMPASS Navigation" className="space-y-1">
      {COMPASS_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveView(item.id)}
            aria-current={active ? "page" : undefined}
            className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
              active
                ? "border border-[var(--archon-accent-blue)]/30 bg-[var(--archon-accent-blue-soft)] text-[var(--archon-text-primary)]"
                : "border border-transparent text-[var(--archon-text-secondary)] hover:bg-[var(--archon-surface-subtle)] hover:text-[var(--archon-text-primary)]"
            }`}
          >
            <Icon
              aria-hidden="true"
              className={`h-4 w-4 shrink-0 transition ${
                active
                  ? "text-[var(--archon-accent-blue)]"
                  : "text-[var(--archon-text-muted)] group-hover:text-[var(--archon-text-primary)]"
              }`}
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold tracking-[0.14em] uppercase">
                {item.label}
              </div>
              <div className="truncate text-[11px] text-[var(--archon-text-muted)]">
                {item.subtitle}
              </div>
            </div>
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar rail */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[var(--archon-border)] bg-[var(--archon-surface)]/80 px-4 py-6 backdrop-blur-md lg:flex">
        <div className="space-y-7">
          <BrandHeader version={version} />
          <div className="space-y-2">
            <div className="px-3 font-mono text-[10px] font-medium tracking-[0.18em] text-[var(--archon-text-muted)] uppercase">
              Compass
            </div>
            {renderLinks()}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3.5">
          <div className="font-mono text-[10px] tracking-wider text-[var(--archon-text-muted)] uppercase">
            Architecture
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--archon-text-secondary)]">
            Local-first modular monolith. External telemetry disabled.
          </p>
        </div>
      </aside>

      {/* Mobile & tablet slide-over drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col justify-between border-r border-[var(--archon-border)] bg-[var(--archon-surface)] px-4 py-6 shadow-[var(--archon-shadow-elevated)]">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <BrandHeader version={version} />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg border border-[var(--archon-border)] p-1.5 text-[var(--archon-text-secondary)] hover:text-[var(--archon-text-primary)]"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
              {renderLinks()}
            </div>
            <div className="text-[11px] text-[var(--archon-text-muted)]">
              ARCHON • Local-First System
            </div>
          </aside>
        </div>
      )}

      {/* Mobile bottom quick navigation */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-[var(--archon-border)] bg-[var(--archon-surface)]/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
      >
        {COMPASS_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] font-medium tracking-wider uppercase transition ${
                active
                  ? "text-[var(--archon-accent-blue)]"
                  : "text-[var(--archon-text-muted)]"
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
