import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#3d52d5", "#22c55e", "#f59e0b", "#ef4444", "#64748b", "#0ea5e9"];

interface StatusPieChartProps {
  data: { name: string; value: number }[];
}

export function StatusPieChart({ data }: StatusPieChartProps) {
  if (!data.length) {
    return <p className="text-xs text-muted-foreground text-center py-8">No chart data</p>;
  }
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

interface InspectionBarChartProps {
  pending: number;
  completed: number;
  overdue: number;
}

export function InspectionBarChart({ pending, completed, overdue }: InspectionBarChartProps) {
  const data = [
    { name: "Pending", count: pending },
    { name: "Completed", count: completed },
    { name: "Overdue", count: overdue },
  ];
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
        <Tooltip />
        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={i === 0 ? "#f59e0b" : i === 1 ? "#22c55e" : "#ef4444"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

interface TypeBarChartProps {
  data: { name: string; value: number }[];
}

export function TypeBarChart({ data }: TypeBarChartProps) {
  if (!data.length) return null;
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
        <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} />
        <Tooltip />
        <Bar dataKey="value" fill="#3d52d5" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
