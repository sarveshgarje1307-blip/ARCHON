import { lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import type { StatusTone } from "../design-system/StatusBadge";
import { useSystemHealth } from "../hooks/useSystemHealth";
import { FrontierShell } from "../layouts/FrontierShell";
import { CommandDashboardPage } from "../pages/CommandDashboardPage";
import { FrontierProvider, useFrontier } from "../stores/useFrontierStore";
import { ThemeProvider } from "../stores/useThemeStore";
import type { SystemHealthState } from "../hooks/useSystemHealth";

const ConsolePage = lazy(() =>
  import("../pages/ConsolePage").then((m) => ({ default: m.ConsolePage }))
);
const ChroniclePage = lazy(() =>
  import("../pages/ChroniclePage").then((m) => ({ default: m.ChroniclePage }))
);
const ControlPage = lazy(() =>
  import("../pages/ControlPage").then((m) => ({ default: m.ControlPage }))
);

function FrontierContent({ healthState }: { healthState: SystemHealthState }) {
  const { activeView } = useFrontier();
  const { data, loading, error } = healthState;

  let statusLabel = "Connecting";
  let statusTone: StatusTone = "loading";

  if (!loading || data || error) {
    if (error || !data) {
      statusLabel = "Backend Offline";
      statusTone = "offline";
    } else if (data.status === "operational") {
      statusLabel = "Operational";
      statusTone = "operational";
    } else {
      statusLabel = "Degraded";
      statusTone = "degraded";
    }
  }

  return (
    <FrontierShell
      version={data?.version ?? "0.1.0"}
      statusLabel={statusLabel}
      statusTone={statusTone}
      onRefreshHealth={healthState.refresh}
    >
      <Suspense
        fallback={
          <div className="py-16 text-center text-xs text-[var(--archon-text-muted)]">
            Loading FRONTIER module...
          </div>
        }
      >
        {activeView === "command" && (
          <CommandDashboardPage healthState={healthState} />
        )}
        {activeView === "console" && <ConsolePage />}
        {activeView === "chronicle" && (
          <ChroniclePage healthState={healthState} />
        )}
        {activeView === "control" && <ControlPage healthState={healthState} />}
      </Suspense>
    </FrontierShell>
  );
}

export function App() {
  const healthState = useSystemHealth();

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <FrontierProvider healthState={healthState}>
          <FrontierContent healthState={healthState} />
        </FrontierProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
