import { AlertTriangle, Bell, CheckCheck, Info, X } from "lucide-react";
import { DemoBadge } from "../../design-system/DemoBadge";
import { useFrontier } from "../../stores/useFrontierStore";

export function BeaconPanel() {
  const {
    beaconOpen,
    setBeaconOpen,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    dismissNotification,
  } = useFrontier();

  if (!beaconOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-label="BEACON Notifications"
      className="absolute right-0 top-12 z-40 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-[var(--archon-border-strong)] bg-[var(--archon-surface)] shadow-[var(--archon-shadow-elevated)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--archon-border)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell
            aria-hidden="true"
            className="h-3.5 w-3.5 text-[var(--archon-accent-blue)]"
          />
          <span className="text-xs font-semibold tracking-wider text-[var(--archon-text-primary)] uppercase">
            BEACON
          </span>
          {unreadCount > 0 && (
            <span className="rounded-full bg-[var(--archon-accent-blue-soft)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--archon-accent-blue)]">
              {unreadCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-[var(--archon-text-secondary)] hover:bg-[var(--archon-surface-subtle)] hover:text-[var(--archon-text-primary)]"
            >
              <CheckCheck aria-hidden="true" className="h-3 w-3" />
              Mark read
            </button>
          )}
          <button
            type="button"
            onClick={() => setBeaconOpen(false)}
            aria-label="Close notifications"
            className="rounded-lg p-1 text-[var(--archon-text-muted)] hover:text-[var(--archon-text-primary)]"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="max-h-80 divide-y divide-[var(--archon-border)] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-[var(--archon-text-muted)]">
            No active notifications.
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              className={`flex items-start justify-between gap-3 px-4 py-3.5 ${
                item.read ? "opacity-75" : "bg-[var(--archon-surface-elevated)]/60"
              }`}
            >
              <div className="flex min-w-0 items-start gap-2.5">
                {item.severity === "info" ? (
                  <Info
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--archon-accent-cyan)]"
                  />
                ) : (
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500"
                  />
                )}
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-medium text-[var(--archon-text-primary)]">
                      {item.title}
                    </span>
                    {item.source === "demo" ? (
                      <DemoBadge label="Demo" />
                    ) : (
                      <span className="rounded bg-[var(--archon-accent-cyan-soft)] px-1.5 py-0.5 font-mono text-[9px] font-medium text-[var(--archon-accent-cyan)] uppercase">
                        Live
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed text-[var(--archon-text-secondary)]">
                    {item.message}
                  </p>
                  <div className="font-mono text-[10px] text-[var(--archon-text-muted)]">
                    {item.timeLabel}
                  </div>
                </div>
              </div>

              {item.source === "demo" && (
                <button
                  type="button"
                  onClick={() => dismissNotification(item.id)}
                  aria-label={`Dismiss ${item.title}`}
                  className="rounded p-1 text-[var(--archon-text-muted)] hover:bg-[var(--archon-surface-subtle)] hover:text-[var(--archon-text-primary)]"
                >
                  <X aria-hidden="true" className="h-3 w-3" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
