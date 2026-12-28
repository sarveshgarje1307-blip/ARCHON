import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchSystemHealth,
  type SystemHealthResponse,
} from "../services/systemService";

export interface TelemetryPoint {
  sample: string;
  latencyMs: number;
}

export interface SystemHealthState {
  data: SystemHealthResponse | null;
  loading: boolean;
  error: string | null;
  lastChecked: Date | null;
  latencyMs: number | null;
  history: TelemetryPoint[];
  refresh: () => Promise<void>;
}

const MAX_HISTORY_POINTS = 12;

export function useSystemHealth(pollIntervalMs = 15000): SystemHealthState {
  const [data, setData] = useState<SystemHealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [history, setHistory] = useState<TelemetryPoint[]>([]);

  const isMountedRef = useRef(true);
  const inFlightRef = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlightRef.current) {
      return;
    }
    inFlightRef.current = true;
    setLoading(true);

    try {
      const result = await fetchSystemHealth();
      if (!isMountedRef.current) {
        return;
      }

      const now = new Date();
      const timestamp = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      setData(result.health);
      setLatencyMs(result.latencyMs);
      setError(null);
      setLastChecked(now);
      setHistory((prev) => [
        ...prev.slice(-(MAX_HISTORY_POINTS - 1)),
        { sample: timestamp, latencyMs: result.latencyMs },
      ]);
    } catch (err) {
      if (!isMountedRef.current) {
        return;
      }
      setError(
        err instanceof Error ? err.message : "Backend connection unavailable."
      );
      setData(null);
      setLatencyMs(null);
      setLastChecked(new Date());
    } finally {
      inFlightRef.current = false;
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    void refresh();
    const interval = window.setInterval(() => {
      void refresh();
    }, pollIntervalMs);

    return () => {
      isMountedRef.current = false;
      window.clearInterval(interval);
    };
  }, [pollIntervalMs, refresh]);

  return {
    data,
    loading,
    error,
    lastChecked,
    latencyMs,
    history,
    refresh,
  };
}
