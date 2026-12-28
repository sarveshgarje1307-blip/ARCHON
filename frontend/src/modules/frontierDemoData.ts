import type {
  BeaconNotification,
  ChronicleEvent,
  DemoAcademicMetric,
  DemoAcademicPoint,
  DemoScheduleSlot,
  DemoTaskItem,
  InsightItem,
} from "./frontierTypes";

export const DEMO_TASKS: DemoTaskItem[] = [
  {
    id: "demo-task-1",
    title: "Review Linear Algebra Eigenvalue Problem Set",
    category: "Academic",
    dueLabel: "Today • 17:00",
    priority: "high",
    completed: false,
    isDemo: true,
  },
  {
    id: "demo-task-2",
    title: "Draft Milestone 3 Memory Schema Notes",
    category: "Engineering",
    dueLabel: "Tomorrow",
    priority: "normal",
    completed: false,
    isDemo: true,
  },
  {
    id: "demo-task-3",
    title: "Summarize Distributed Systems Lecture 04",
    category: "Academic",
    dueLabel: "Completed",
    priority: "normal",
    completed: true,
    isDemo: true,
  },
  {
    id: "demo-task-4",
    title: "Verify Local Sanctum Backup Retention Policy",
    category: "Personal",
    dueLabel: "This Week",
    priority: "normal",
    completed: false,
    isDemo: true,
  },
];

export const DEMO_DAILY_SCHEDULE: DemoScheduleSlot[] = [
  {
    id: "sched-1",
    time: "09:00",
    title: "Deep Focus Block — Core Architecture",
    context: "90 min uninterrupted session",
    status: "completed",
    isDemo: true,
  },
  {
    id: "sched-2",
    time: "14:00",
    title: "Systems Engineering Seminar",
    context: "Academic • Module 04",
    status: "active",
    isDemo: true,
  },
  {
    id: "sched-3",
    time: "18:30",
    title: "Daily Review & Task Synthesis",
    context: "15 min planning cadence",
    status: "upcoming",
    isDemo: true,
  },
];

export const DEMO_WEEKLY_FOCUS: DemoAcademicPoint[] = [
  { day: "Mon", focusHours: 4.2, targetHours: 4.5 },
  { day: "Tue", focusHours: 5.1, targetHours: 4.5 },
  { day: "Wed", focusHours: 3.8, targetHours: 4.5 },
  { day: "Thu", focusHours: 5.6, targetHours: 4.5 },
  { day: "Fri", focusHours: 4.9, targetHours: 4.5 },
  { day: "Sat", focusHours: 3.4, targetHours: 3.0 },
  { day: "Sun", focusHours: 2.6, targetHours: 3.0 },
];

export const DEMO_ACADEMIC_METRICS: DemoAcademicMetric[] = [
  { label: "Weekly Focus", value: "29.6 hrs", delta: "Sample cadence", isDemo: true },
  { label: "Course Modules", value: "4 Active", delta: "Sample term", isDemo: true },
  { label: "Completion Rate", value: "84%", delta: "Demo baseline", isDemo: true },
];

export const DEMO_INSIGHTS: InsightItem[] = [
  {
    id: "insight-demo-1",
    title: "Focus Cadence Opportunity",
    summary:
      "Sample weekly focus data shows highest deep-work consistency between 09:00 and 12:00. Scheduling technical synthesis early preserves afternoon bandwidth.",
    source: "demo",
    actionLabel: "Open Console Preview",
    targetView: "console",
  },
  {
    id: "insight-demo-2",
    title: "Upcoming Academic Checkpoint",
    summary:
      "Sample reminder: 1 high-priority academic problem set is marked pending for today. Connect the Memory & Tasks backend in a future milestone to track real deadlines.",
    source: "demo",
    actionLabel: "View Chronicle",
    targetView: "chronicle",
  },
];

export const DEMO_CHRONICLE_EVENTS: ChronicleEvent[] = [
  {
    id: "chr-demo-1",
    timestamp: "Sample • Today 09:05",
    title: "Focus Block Completed",
    detail: "Sample productivity entry: 90-minute core architecture session logged.",
    category: "productivity",
    source: "demo",
  },
  {
    id: "chr-demo-2",
    timestamp: "Sample • Yesterday 21:15",
    title: "Local Sanctum Policy Check",
    detail: "Sample security check: All private storage remains scoped to local filesystem.",
    category: "security",
    source: "demo",
  },
  {
    id: "chr-demo-3",
    timestamp: "Sample • Yesterday 16:40",
    title: "Academic Notes Indexed",
    detail: "Sample workspace event: Lecture 04 summary tagged under Distributed Systems.",
    category: "productivity",
    source: "demo",
  },
];

export const DEMO_NOTIFICATIONS: BeaconNotification[] = [
  {
    id: "notif-demo-1",
    title: "Milestone 2 UI Preview Active",
    message:
      "FRONTIER is running with live backend health telemetry. Task, academic, and AI prompt responses use clearly marked demonstration previews.",
    timeLabel: "System Notice",
    severity: "info",
    read: false,
    source: "demo",
  },
  {
    id: "notif-demo-2",
    title: "Sample Reminder: Eigenvalue Problem Set",
    message: "Demonstration task reminder scheduled for 17:00 today.",
    timeLabel: "Sample • 1h ago",
    severity: "info",
    read: false,
    source: "demo",
  },
];

export const CONSOLE_PROMPT_SUGGESTIONS: string[] = [
  "Check live backend and SQLite health status",
  "Explain what is live vs. demonstration data in FRONTIER",
  "Draft a structured study plan for this evening",
  "Summarize ARCHON's local-first security posture",
];
