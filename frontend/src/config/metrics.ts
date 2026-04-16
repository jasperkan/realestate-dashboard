import type { MetricKey, StateMetrics } from "../types";

export interface MetricConfig {
  label: string;
  description: string;
  format: (val: number) => string;
  higherIsBetter: boolean;
}

export const METRIC_CONFIG: Record<MetricKey, MetricConfig> = {
  investment_score: {
    label: "Investment Score",
    description: "Composite score (0–100)",
    format: (v) => v.toFixed(1),
    higherIsBetter: true,
  },
  cap_rate: {
    label: "Cap Rate",
    description: "Estimated annual return (rent / home value)",
    format: (v) => `${v.toFixed(1)}%`,
    higherIsBetter: true,
  },
  vacancy_rate: {
    label: "Vacancy Rate",
    description: "% of housing units vacant",
    format: (v) => `${v.toFixed(1)}%`,
    higherIsBetter: false,
  },
  unemployment_rate: {
    label: "Unemployment Rate",
    description: "Annual average unemployment rate",
    format: (v) => `${v.toFixed(1)}%`,
    higherIsBetter: false,
  },
  price_to_rent_ratio: {
    label: "Price-to-Rent Ratio",
    description: "Median home price ÷ annual rent (lower = better for investors)",
    format: (v) => v.toFixed(1),
    higherIsBetter: false,
  },
  median_home_value: {
    label: "Median Home Value",
    description: "Median owner-occupied home value",
    format: (v) => `$${(v / 1000).toFixed(0)}K`,
    higherIsBetter: false,
  },
  median_monthly_rent: {
    label: "Median Monthly Rent",
    description: "Median gross rent per month",
    format: (v) => `$${v.toLocaleString()}`,
    higherIsBetter: true,
  },
};

export const METRIC_KEYS = Object.keys(METRIC_CONFIG) as MetricKey[];

export function getMetricValue(state: StateMetrics, key: MetricKey): number | null {
  return state[key] as number | null;
}
