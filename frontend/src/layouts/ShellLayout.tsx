import type { ReactNode } from "react";
import { StatusBadge, type StatusTone } from "../design-system/StatusBadge";

interface ShellLayoutProps {
  children: ReactNode;
  version: string;
  statusLabel: string;
  statusTone: StatusTone;
}

export function ShellLayout({
  children,
  version,
  statusLabel,
  statusTone,
}: ShellLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0A0D12] text-[#E6EDF3]">
      {/* Subtle midnight ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(47,129,247,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(88,166,184,0.08),transparent_50%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:48px_48px]"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-6 sm:px-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2F81F7]/30 bg-[#101622] shadow-[0_0_20px_rgba(47,129,247,0.15)]">
              <span className="font-mono text-sm font-semibold tracking-wider text-[#2F81F7]">
                A
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-semibold tracking-[0.22em] text-white uppercase">
                  ARCHON
                </span>
                <span className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
                  v{version}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Personal AI Intelligence System
              </p>
            </div>
          </div>

          <StatusBadge label={statusLabel} tone={statusTone} />
        </header>

        <main className="flex flex-1 flex-col justify-center py-12">
          {children}
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-5 text-xs text-slate-500">
          <span>ARCHON Foundation • Modular Monolith • Local-First</span>
          <span className="font-mono">Phase: Foundation</span>
        </footer>
      </div>
    </div>
  );
}
