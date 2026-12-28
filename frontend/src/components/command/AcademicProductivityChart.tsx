import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DemoAcademicPoint } from "../../modules/frontierTypes";

export default function AcademicProductivityChart({
  data,
}: {
  data: DemoAcademicPoint[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barSize={18}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="var(--archon-border)"
        />
        <XAxis
          dataKey="day"
          tick={{ fill: "var(--archon-text-muted)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "var(--archon-text-muted)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={26}
        />
        <Tooltip
          cursor={{ fill: "var(--archon-accent-blue-soft)" }}
          contentStyle={{
            backgroundColor: "var(--archon-surface)",
            borderColor: "var(--archon-border-strong)",
            borderRadius: "10px",
            fontSize: "12px",
            color: "var(--archon-text-primary)",
          }}
        />
        <Bar
          dataKey="focusHours"
          name="Focus Hours (Sample)"
          fill="var(--archon-accent-blue)"
          radius={[6, 6, 0, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
