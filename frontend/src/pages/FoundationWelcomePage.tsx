import { domAnimation, LazyMotion, m } from "framer-motion";
import { Lock, Server, Sparkles } from "lucide-react";
import { SystemStatusPanel } from "../components/SystemStatusPanel";
import type { SystemHealthState } from "../hooks/useSystemHealth";

interface FoundationWelcomePageProps {
  healthState: SystemHealthState;
}

const FOUNDATION_PILLARS = [
  {
    icon: Server,
    title: "Modular Monolith",
    description:
      "Clean subsystem isolation under a unified local API core without microservice sprawl.",
  },
  {
    icon: Lock,
    title: "Local-First Control",
    description:
      "Private memory, relational state, and operational telemetry remain on your hardware.",
  },
  {
    icon: Sparkles,
    title: "Provider-Independent",
    description:
      "Engineered for independent intelligence orchestration without vendor lock-in.",
  },
];

export function FoundationWelcomePage({
  healthState,
}: FoundationWelcomePageProps) {
  return (
    <LazyMotion features={domAnimation}>
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="space-y-6 lg:col-span-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2F81F7]/25 bg-[#2F81F7]/10 px-3 py-1 text-xs font-medium text-[#79B4FF]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#2F81F7]"
            />
            Foundation Milestone • Environment Initialized
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Command Your{" "}
              <span className="bg-gradient-to-r from-[#2F81F7] to-[#58A6B8] bg-clip-text text-transparent">
                Digital World.
              </span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
              ARCHON is an independent personal AI intelligence system. The
              foundational backend core, local SQLite storage, and command
              interface link are active and ready for progressive subsystem
              development.
            </p>
          </div>

          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            {FOUNDATION_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-white/[0.06] bg-[#0F141C]/70 p-4"
                >
                  <Icon aria-hidden="true" className="h-4 w-4 text-[#58A6B8]" />
                  <h2 className="mt-3 text-xs font-semibold tracking-wide text-slate-200">
                    {pillar.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </m.div>

        <m.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
          className="lg:col-span-6"
        >
          <SystemStatusPanel healthState={healthState} />
        </m.div>
      </div>
    </LazyMotion>
  );
}
