import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEMO_NOTIFICATIONS,
  DEMO_TASKS,
} from "../modules/frontierDemoData";
import type {
  BeaconNotification,
  ConsoleEntry,
  DemoTaskItem,
  FrontierView,
} from "../modules/frontierTypes";
import type { SystemHealthState } from "../hooks/useSystemHealth";

interface FrontierContextValue {
  activeView: FrontierView;
  setActiveView: (view: FrontierView) => void;
  seekerOpen: boolean;
  setSeekerOpen: (open: boolean) => void;
  beaconOpen: boolean;
  setBeaconOpen: (open: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  tasks: DemoTaskItem[];
  toggleTask: (id: string) => void;
  addSessionTask: (title: string) => void;
  notifications: BeaconNotification[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;
  consoleEntries: ConsoleEntry[];
  submitConsolePrompt: (prompt: string, scope?: string) => void;
  clearConsole: () => void;
  toastMessage: string | null;
  notifyToast: (message: string) => void;
}

const FrontierContext = createContext<FrontierContextValue | null>(null);

function buildConsolePreviewReply(
  prompt: string,
  scope: string,
  healthState: SystemHealthState
): { content: string; mode: "live-system" | "interface-preview" } {
  const normalized = prompt.toLowerCase();
  const { data, error, latencyMs } = healthState;

  if (
    normalized.includes("health") ||
    normalized.includes("status") ||
    normalized.includes("backend") ||
    normalized.includes("sqlite") ||
    normalized.includes("database")
  ) {
    if (error || !data) {
      return {
        mode: "live-system",
        content: `Live Diagnostic Result: Backend is currently unreachable (${error ?? "connection failed"}). Verify Uvicorn is running on 127.0.0.1:8000.`,
      };
    }

    return {
      mode: "live-system",
      content: `Live Diagnostic Result: ${data.system} v${data.version} is "${data.status}". Backend core is "${data.components.backend}" and SQLite storage is "${data.components.database}"${latencyMs !== null ? ` (${latencyMs} ms probe latency)` : ""}.`,
    };
  }

  if (normalized.includes("demo") || normalized.includes("milestone") || normalized.includes("live")) {
    return {
      mode: "live-system",
      content:
        "Live vs. Preview Boundary: Backend connectivity, SQLite health verification, latency telemetry, theme persistence, search, and navigation are real. Tasks, schedules, academic charts, and AI reasoning responses are FRONTIER Milestone 2 interface previews pending backend intelligence modules.",
    };
  }

  if (normalized.includes("security") || normalized.includes("local")) {
    return {
      mode: "live-system",
      content:
        "Security Posture: Backend binds to 127.0.0.1:8000, frontend binds to 127.0.0.1:5173, external font CDNs and external telemetry are disabled, and SQLite storage remains local under storage/database/archon.db.",
    };
  }

  return {
    mode: "interface-preview",
    content: `[Interface Preview — AI Engine Not Connected] Received prompt under "${scope}" scope: "${prompt}". Provider-independent intelligence orchestration will be implemented in a future backend milestone; no external AI API was contacted.`,
  };
}

export function FrontierProvider({
  children,
  healthState,
}: {
  children: ReactNode;
  healthState: SystemHealthState;
}) {
  const [activeView, setActiveViewState] = useState<FrontierView>("command");
  const [seekerOpen, setSeekerOpen] = useState(false);
  const [beaconOpen, setBeaconOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [tasks, setTasks] = useState<DemoTaskItem[]>(DEMO_TASKS);
  const [notifications, setNotifications] =
    useState<BeaconNotification[]>(DEMO_NOTIFICATIONS);
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notifyToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSeekerOpen((prev) => !prev);
        setBeaconOpen(false);
      } else if (event.key === "Escape") {
        setSeekerOpen(false);
        setBeaconOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const setActiveView = useCallback((view: FrontierView) => {
    setActiveViewState(view);
    setMobileNavOpen(false);
    setBeaconOpen(false);
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const addSessionTask = useCallback(
    (title: string) => {
      const trimmed = title.trim();
      if (!trimmed) {
        return;
      }
      const nextTask: DemoTaskItem = {
        id: `session-task-${Date.now()}`,
        title: trimmed,
        category: "Personal",
        dueLabel: "Session Preview",
        priority: "normal",
        completed: false,
        isDemo: true,
      };
      setTasks((prev) => [nextTask, ...prev]);
      notifyToast("Added task to local session preview.");
    },
    [notifyToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const submitConsolePrompt = useCallback(
    (prompt: string, scope = "System & Workspace") => {
      const trimmed = prompt.trim();
      if (!trimmed) {
        return;
      }
      const timeLabel = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      const userEntry: ConsoleEntry = {
        id: `usr-${Date.now()}`,
        role: "user",
        content: trimmed,
        timestamp: timeLabel,
        scope,
        mode: "interface-preview",
      };

      const reply = buildConsolePreviewReply(trimmed, scope, healthState);
      const replyEntry: ConsoleEntry = {
        id: `sys-${Date.now() + 1}`,
        role: "archon-preview",
        content: reply.content,
        timestamp: timeLabel,
        scope,
        mode: reply.mode,
      };

      setConsoleEntries((prev) => [...prev, userEntry, replyEntry]);
    },
    [healthState]
  );

  const clearConsole = useCallback(() => {
    setConsoleEntries([]);
  }, []);

  const liveHealthAlert = useMemo<BeaconNotification | null>(() => {
    if (healthState.loading && !healthState.data && !healthState.error) {
      return null;
    }
    if (healthState.error || !healthState.data) {
      return {
        id: "live-backend-offline",
        title: "Backend Connection Offline",
        message:
          healthState.error ??
          "Unable to reach GET /api/v1/system/health on localhost.",
        timeLabel: "Live Probe",
        severity: "critical",
        read: false,
        source: "live",
      };
    }
    if (healthState.data.status !== "operational") {
      return {
        id: "live-backend-degraded",
        title: "System Degraded",
        message: `SQLite storage status reported as "${healthState.data.components.database}".`,
        timeLabel: "Live Probe",
        severity: "warning",
        read: false,
        source: "live",
      };
    }
    return null;
  }, [healthState.data, healthState.error, healthState.loading]);

  const combinedNotifications = useMemo(() => {
    return liveHealthAlert ? [liveHealthAlert, ...notifications] : notifications;
  }, [liveHealthAlert, notifications]);

  const unreadCount = useMemo(
    () => combinedNotifications.filter((n) => !n.read).length,
    [combinedNotifications]
  );

  return (
    <FrontierContext.Provider
      value={{
        activeView,
        setActiveView,
        seekerOpen,
        setSeekerOpen,
        beaconOpen,
        setBeaconOpen,
        mobileNavOpen,
        setMobileNavOpen,
        tasks,
        toggleTask,
        addSessionTask,
        notifications: combinedNotifications,
        unreadCount,
        markAllNotificationsRead,
        dismissNotification,
        consoleEntries,
        submitConsolePrompt,
        clearConsole,
        toastMessage,
        notifyToast,
      }}
    >
      {children}
    </FrontierContext.Provider>
  );
}

export function useFrontier(): FrontierContextValue {
  const ctx = useContext(FrontierContext);
  if (!ctx) {
    throw new Error("useFrontier must be used within a FrontierProvider.");
  }
  return ctx;
}
