import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TelemetryPoint } from "../hooks/useSystemHealth";

interface TelemetryChartProps {
  data: TelemetryPoint[];
}

export default function TelemetryChart({ data }: TelemetryChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="archonLatency" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--archon-accent-blue)" stopOpacity={0.32} />
            <stop offset="95%" stopColor="var(--archon-accent-blue)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="sample" hide />
        <YAxis hide domain={[0, "dataMax + 10"]} />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--archon-surface)",
            borderColor: "var(--archon-border-strong)",
            borderRadius: "10px",
            fontSize: "12px",
            color: "var(--archon-text-primary)",
          }}
        />
        <Area
          type="monotone"
          dataKey="latencyMs"
          stroke="var(--archon-accent-blue)"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#archonLatency)"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
