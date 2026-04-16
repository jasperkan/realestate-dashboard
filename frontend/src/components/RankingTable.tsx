import { useState } from "react";
import type { StateMetrics, MetricKey } from "../types";
import { METRIC_CONFIG } from "../config/metrics";

interface Props {
  states: StateMetrics[];
  selectedFips: string | null;
  onSelectState: (fips: string) => void;
}

type SortKey = "rank" | MetricKey;
type SortDir = "asc" | "desc";

const COLUMNS: { key: SortKey; label: string; format: (s: StateMetrics) => string }[] = [
  { key: "rank", label: "Rank", format: (s) => s.rank?.toString() ?? "—" },
  { key: "investment_score", label: "Score", format: (s) => s.investment_score?.toFixed(1) ?? "—" },
  { key: "cap_rate", label: "Cap Rate", format: (s) => s.cap_rate ? `${s.cap_rate.toFixed(1)}%` : "—" },
  { key: "vacancy_rate", label: "Vacancy", format: (s) => s.vacancy_rate ? `${s.vacancy_rate.toFixed(1)}%` : "—" },
  { key: "unemployment_rate", label: "Unemployment", format: (s) => s.unemployment_rate ? `${s.unemployment_rate.toFixed(1)}%` : "—" },
  { key: "price_to_rent_ratio", label: "P/R Ratio", format: (s) => s.price_to_rent_ratio?.toFixed(1) ?? "—" },
  { key: "median_home_value", label: "Median Home", format: (s) => s.median_home_value ? `$${(s.median_home_value / 1000).toFixed(0)}K` : "—" },
  { key: "median_monthly_rent", label: "Median Rent", format: (s) => s.median_monthly_rent ? `$${s.median_monthly_rent.toLocaleString()}` : "—" },
];

function scoreColor(score: number | null): string {
  if (score === null) return "";
  if (score >= 70) return "text-green-400";
  if (score >= 45) return "text-yellow-400";
  return "text-red-400";
}

export default function RankingTable({ states, selectedFips, onSelectState }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "rank" ? "asc" : "desc");
    }
  }

  const sorted = [...states].sort((a, b) => {
    let aVal: number | null = null;
    let bVal: number | null = null;

    if (sortKey === "rank") {
      aVal = a.rank;
      bVal = b.rank;
    } else {
      aVal = a[sortKey] as number | null;
      bVal = b[sortKey] as number | null;
    }

    if (aVal === null && bVal === null) return 0;
    if (aVal === null) return 1;
    if (bVal === null) return -1;
    return sortDir === "asc" ? aVal - bVal : bVal - aVal;
  });

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-800 text-gray-400">
            <th className="px-4 py-3 text-left font-medium w-36">State</th>
            {COLUMNS.map(({ key, label }) => (
              <th
                key={key}
                className="px-3 py-3 text-right font-medium cursor-pointer hover:text-white select-none whitespace-nowrap"
                onClick={() => handleSort(key)}
              >
                {label}
                {sortKey === key && (
                  <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((state, i) => {
            const isSelected = state.fips === selectedFips;
            return (
              <tr
                key={state.fips}
                onClick={() => onSelectState(state.fips)}
                className={`cursor-pointer border-t border-gray-800 transition-colors ${
                  isSelected
                    ? "bg-blue-900/30"
                    : i % 2 === 0
                    ? "bg-gray-900/50 hover:bg-gray-800/50"
                    : "bg-gray-900 hover:bg-gray-800/50"
                }`}
              >
                <td className="px-4 py-2.5 font-medium">
                  <span className="mr-2 text-gray-500 text-xs">{state.abbreviation}</span>
                  {state.name}
                </td>
                {COLUMNS.map(({ key, format }) => (
                  <td
                    key={key}
                    className={`px-3 py-2.5 text-right tabular-nums ${
                      key === "investment_score" ? scoreColor(state.investment_score) : "text-gray-300"
                    }`}
                  >
                    {format(state)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
