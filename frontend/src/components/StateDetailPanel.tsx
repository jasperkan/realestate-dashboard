import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { StateMetrics } from "../types";
import { METRIC_CONFIG } from "../config/metrics";

interface Props {
  state: StateMetrics;
  onClose: () => void;
}

function MetricCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className={`rounded-lg p-3 ${highlight ? "bg-blue-900/40 border border-blue-700" : "bg-gray-800"}`}>
      <div className="text-xs text-gray-400 mb-1">{label}</div>
      <div className={`text-lg font-semibold ${highlight ? "text-blue-300" : "text-white"}`}>
        {value}
      </div>
    </div>
  );
}

function scoreColor(score: number): string {
  if (score >= 70) return "text-green-400";
  if (score >= 45) return "text-yellow-400";
  return "text-red-400";
}

export default function StateDetailPanel({ state, onClose }: Props) {
  const fmt = (key: keyof typeof METRIC_CONFIG, val: number | null) =>
    val !== null ? METRIC_CONFIG[key as keyof typeof METRIC_CONFIG].format(val) : "N/A";

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">{state.name}</h2>
          {state.rank && (
            <span className="text-sm text-gray-400">
              Ranked #{state.rank} of {state.rank <= 51 ? "51" : "51"} markets
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white text-xl leading-none p-1"
        >
          ×
        </button>
      </div>

      {/* Investment Score */}
      {state.investment_score !== null && (
        <div className="bg-gray-800 rounded-xl p-4 mb-4 text-center">
          <div className="text-sm text-gray-400 mb-1">Investment Score</div>
          <div className={`text-5xl font-bold ${scoreColor(state.investment_score)}`}>
            {state.investment_score.toFixed(1)}
          </div>
          <div className="text-xs text-gray-500 mt-1">out of 100</div>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <MetricCard label="Cap Rate" value={fmt("cap_rate", state.cap_rate)} />
        <MetricCard label="Price-to-Rent Ratio" value={fmt("price_to_rent_ratio", state.price_to_rent_ratio)} />
        <MetricCard label="Vacancy Rate" value={fmt("vacancy_rate", state.vacancy_rate)} />
        <MetricCard label="Unemployment Rate" value={fmt("unemployment_rate", state.unemployment_rate)} />
        <MetricCard label="Median Home Value" value={fmt("median_home_value", state.median_home_value)} />
        <MetricCard label="Median Monthly Rent" value={fmt("median_monthly_rent", state.median_monthly_rent)} />
      </div>

      {/* Unemployment Trend Chart */}
      {state.unemployment_history.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-2">Unemployment Rate Trend</h3>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={state.unemployment_history} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="year"
                tick={{ fill: "#9ca3af", fontSize: 11 }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#9ca3af", fontSize: 11 }}
                tickFormatter={(v) => `${v}%`}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{ backgroundColor: "#1f2937", border: "none", borderRadius: "6px" }}
                labelStyle={{ color: "#e5e7eb" }}
                formatter={(v: number) => [`${v.toFixed(1)}%`, "Unemployment"]}
              />
              <Line
                type="monotone"
                dataKey="rate"
                stroke="#60a5fa"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
