import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
import {
  extractErrorMessage,
  fetchConversationDetail,
  fetchConversations,
  fetchIntelligenceStatus,
  sendIntelligenceMessage,
  type ConversationSummary,
  type IntelligenceStatusResponse,
} from "../services/intelligenceService";
import { createSubmissionGate } from "../services/submissionGuard";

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
  activeConversationId: string | null;
  conversations: ConversationSummary[];
  consoleEntries: ConsoleEntry[];
  consoleLoading: boolean;
  consoleError: string | null;
  intelligenceStatus: IntelligenceStatusResponse | null;
  submitConsolePrompt: (prompt: string, scope?: string) => Promise<void>;
  selectConversation: (conversationId: string) => Promise<void>;
  startNewConversation: () => void;
  refreshIntelligenceStatus: () => Promise<void>;
  toastMessage: string | null;
  notifyToast: (message: string) => void;
}

const FrontierContext = createContext<FrontierContextValue | null>(null);

function formatTurnTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return parsed.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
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

  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    null
  );
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [consoleLoading, setConsoleLoading] = useState(false);
  const [consoleError, setConsoleError] = useState<string | null>(null);
  const [intelligenceStatus, setIntelligenceStatus] =
    useState<IntelligenceStatusResponse | null>(null);

  const consoleGateRef = useRef(createSubmissionGate());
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

  const refreshIntelligenceStatus = useCallback(async () => {
    try {
      const [statusData, convList] = await Promise.all([
        fetchIntelligenceStatus(),
        fetchConversations(),
      ]);
      setIntelligenceStatus(statusData);
      setConversations(convList);
    } catch {
      // Backend connectivity status is surfaced via healthState and consoleError.
    }
  }, []);

  useEffect(() => {
    void refreshIntelligenceStatus();
  }, [refreshIntelligenceStatus]);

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
    async (prompt: string, scope = "System & Workspace") => {
      const trimmed = prompt.trim();
      if (!trimmed || consoleGateRef.current.isInFlight()) {
        return;
      }

      await consoleGateRef.current.run(async () => {
        setConsoleLoading(true);
        setConsoleError(null);

        try {
          const res = await sendIntelligenceMessage({
            message: trimmed,
            conversation_id: activeConversationId,
            scope,
          });

          setActiveConversationId(res.conversation_id);

          const userEntry: ConsoleEntry = {
            id: res.user_message.id,
            requestId: res.request_id,
            role: "user",
            content: res.user_message.content,
            timestamp: formatTurnTime(res.user_message.created_at),
            scope: res.scope,
            providerId: null,
            modelId: null,
            responseMode: null,
            isDeterministicDev: false,
          };

          const assistantEntry: ConsoleEntry = {
            id: res.assistant_message.id,
            requestId: res.request_id,
            role: "assistant",
            content: res.assistant_message.content,
            timestamp: formatTurnTime(res.assistant_message.created_at),
            scope: res.scope,
            providerId: res.provider.provider_id,
            modelId: res.provider.model_id,
            responseMode: res.provider.response_mode,
            isDeterministicDev: res.provider.is_deterministic_dev,
            oracle: res.oracle,
          };

          setConsoleEntries((prev) => [...prev, userEntry, assistantEntry]);

          const updatedConvs = await fetchConversations();
          setConversations(updatedConvs);
        } catch (err) {
          setConsoleError(
            extractErrorMessage(
              err,
              "Unable to reach ARCHON intelligence core on localhost."
            )
          );
        } finally {
          setConsoleLoading(false);
        }
      });
    },
    [activeConversationId]
  );

  const selectConversation = useCallback(async (conversationId: string) => {
    setConsoleLoading(true);
    setConsoleError(null);
    try {
      const detail = await fetchConversationDetail(conversationId);
      setActiveConversationId(detail.conversation.id);
      setConsoleEntries(
        detail.messages.map((msg) => ({
          id: msg.id,
          requestId: msg.request_id,
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.content,
          timestamp: formatTurnTime(msg.created_at),
          scope: detail.conversation.scope,
          providerId: msg.provider_id,
          modelId: msg.model_id,
          responseMode: msg.response_mode,
          isDeterministicDev: msg.response_mode === "deterministic_development",
          oracle: msg.oracle ?? undefined,
        }))
      );
    } catch (err) {
      setConsoleError(
        extractErrorMessage(err, "Failed to load conversation history.")
      );
    } finally {
      setConsoleLoading(false);
    }
  }, []);

  const startNewConversation = useCallback(() => {
    setActiveConversationId(null);
    setConsoleEntries([]);
    setConsoleError(null);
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
        activeConversationId,
        conversations,
        consoleEntries,
        consoleLoading,
        consoleError,
        intelligenceStatus,
        submitConsolePrompt,
        selectConversation,
        startNewConversation,
        refreshIntelligenceStatus,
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
