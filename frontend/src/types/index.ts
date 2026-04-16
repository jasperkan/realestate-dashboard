export interface UnemploymentPoint {
  year: number;
  rate: number;
}

export interface StateMetrics {
  fips: string;
  name: string;
  abbreviation: string;
  median_home_value: number | null;
  median_monthly_rent: number | null;
  vacancy_rate: number | null;
  unemployment_rate: number | null;
  cap_rate: number | null;
  price_to_rent_ratio: number | null;
  investment_score: number | null;
  rank: number | null;
  unemployment_history: UnemploymentPoint[];
}

export type MetricKey =
  | "investment_score"
  | "cap_rate"
  | "vacancy_rate"
  | "unemployment_rate"
  | "price_to_rent_ratio"
  | "median_home_value"
  | "median_monthly_rent";
