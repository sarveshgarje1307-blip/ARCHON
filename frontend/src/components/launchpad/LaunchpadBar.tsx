import {
  History,
  RefreshCw,
  Search,
  SlidersHorizontal,
  SunMoon,
  Terminal,
} from "lucide-react";
import { SurfaceCard } from "../../design-system/SurfaceCard";
import { useFrontier } from "../../stores/useFrontierStore";
import { useTheme } from "../../stores/useThemeStore";

export function LaunchpadBar({
  onRefreshHealth,
  isRefreshing,
}: {
  onRefreshHealth: () => Promise<void>;
  isRefreshing: boolean;
}) {
  const { setActiveView, setSeekerOpen, notifyToast } = useFrontier();
  const { toggleTheme } = useTheme();

  const actions = [
    {
      id: "verify-health",
      label: "Verify Health",
      hint: "Live SQLite probe",
      icon: RefreshCw,
      spinning: isRefreshing,
      onClick: () => {
        void onRefreshHealth().then(() =>
          notifyToast("Verified backend & SQLite health link.")
        );
      },
    },
    {
      id: "open-console",
      label: "Open Console",
      hint: "AI command surface",
      icon: Terminal,
      onClick: () => setActiveView("console"),
    },
    {
      id: "open-seeker",
      label: "Universal Search",
      hint: "Shortcut Ctrl+K",
      icon: Search,
      onClick: () => setSeekerOpen(true),
    },
    {
      id: "open-chronicle",
      label: "Chronicle",
      hint: "Activity timeline",
      icon: History,
      onClick: () => setActiveView("chronicle"),
    },
    {
      id: "toggle-theme",
      label: "Switch Theme",
      hint: "PRISM dark / light",
      icon: SunMoon,
      onClick: () => {
        toggleTheme();
        notifyToast("Updated PRISM theme.");
      },
    },
    {
      id: "open-control",
      label: "Control",
      hint: "Profile & system",
      icon: SlidersHorizontal,
      onClick: () => setActiveView("control"),
    },
  ];

  return (
    <SurfaceCard aria-label="LAUNCHPAD Quick Actions" className="p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-mono text-[11px] font-medium tracking-[0.16em] text-[var(--archon-text-muted)] uppercase">
          Launchpad • Quick Actions
        </h2>
        <span className="text-[11px] text-[var(--archon-text-muted)]">
          Direct Workspace Controls
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              onClick={action.onClick}
              disabled={action.id === "verify-health" && isRefreshing}
              className="group flex flex-col items-start gap-2 rounded-xl border border-[var(--archon-border)] bg-[var(--archon-surface-elevated)] p-3 text-left transition hover:border-[var(--archon-accent-blue)]/40 hover:bg-[var(--archon-accent-blue-soft)] disabled:opacity-60"
            >
              <Icon
                aria-hidden="true"
                className={`h-4 w-4 text-[var(--archon-accent-blue)] ${
                  action.spinning ? "animate-spin" : ""
                }`}
              />
              <div>
                <div className="text-xs font-medium text-[var(--archon-text-primary)]">
                  {action.label}
                </div>
                <div className="text-[10px] text-[var(--archon-text-muted)]">
                  {action.hint}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </SurfaceCard>
  );
}
