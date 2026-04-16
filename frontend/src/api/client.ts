import axios from "axios";
import type { StateMetrics } from "../types";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function fetchAllStates(): Promise<StateMetrics[]> {
  const { data } = await axios.get<StateMetrics[]>(`${BASE_URL}/api/states`);
  return data;
}
