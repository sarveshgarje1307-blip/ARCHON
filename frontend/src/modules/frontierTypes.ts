import type { OracleTraceSummary } from "../services/intelligenceService";

export type FrontierView = "command" | "console" | "chronicle" | "control";

export interface DemoTaskItem {
  id: string;
  title: string;
  category: "Academic" | "Engineering" | "Personal";
  dueLabel: string;
  priority: "high" | "normal";
  completed: boolean;
  isDemo: true;
}

export interface DemoScheduleSlot {
  id: string;
  time: string;
  title: string;
  context: string;
  status: "completed" | "active" | "upcoming";
  isDemo: true;
}

export interface DemoAcademicPoint {
  day: string;
  focusHours: number;
  targetHours: number;
}

export interface DemoAcademicMetric {
  label: string;
  value: string;
  delta: string;
  isDemo: true;
}

export interface InsightItem {
  id: string;
  title: string;
  summary: string;
  source: "live" | "demo";
  actionLabel?: string;
  targetView?: FrontierView;
}

export interface ChronicleEvent {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  category: "system" | "productivity" | "security";
  source: "live" | "demo";
}

export interface BeaconNotification {
  id: string;
  title: string;
  message: string;
  timeLabel: string;
  severity: "info" | "warning" | "critical";
  read: boolean;
  source: "live" | "demo";
}

export interface ConsoleEntry {
  id: string;
  requestId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  scope: string;
  providerId: string | null;
  modelId: string | null;
  responseMode: string | null;
  isDeterministicDev: boolean;
  oracle?: OracleTraceSummary;
}
