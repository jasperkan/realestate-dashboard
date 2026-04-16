import { useEffect, useState } from "react";
import { fetchAllStates } from "./api/client";
import type { StateMetrics, MetricKey } from "./types";
import { METRIC_CONFIG } from "./config/metrics";
import MetricSelector from "./components/MetricSelector";
import USMap from "./components/Map";
import RankingTable from "./components/RankingTable";
import StateDetailPanel from "./components/StateDetailPanel";

export default function App() {
  const [states, setStates] = useState<StateMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>("investment_score");
  const [selectedFips, setSelectedFips] = useState<string | null>(null);

  useEffect(() => {
    fetchAllStates()
      .then(setStates)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const selectedState = selectedFips
    ? states.find((s) => s.fips === selectedFips) ?? null
    : null;

  function handleSelectState(fips: string) {
    setSelectedFips((prev) => (prev === fips ? null : fips));
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight">
          US Real Estate Investment Dashboard
        </h1>
        <p className="text-sm text-gray-400 mt-0.5">
          State-level metrics sourced from Census ACS &amp; BLS. Cap rate and
          score are estimates based on median data.
        </p>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col gap-4 p-6">
        {/* Metric selector */}
        <div>
          <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">
            Map metric — {METRIC_CONFIG[selectedMetric].description}
          </p>
          <MetricSelector selected={selectedMetric} onChange={setSelectedMetric} />
        </div>

        {loading && (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            Loading data from Census &amp; BLS APIs…
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-red-900/30 border border-red-700 p-4 text-red-300">
            Failed to load data: {error}
            <br />
            <span className="text-xs text-red-400">
              Make sure the backend is running at http://localhost:8000
            </span>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Map + Detail Panel */}
            <div className="flex gap-4">
              <div className="flex-1 bg-gray-900 rounded-xl p-4 min-w-0">
                <USMap
                  states={states}
                  selectedMetric={selectedMetric}
                  selectedFips={selectedFips}
                  onSelectState={handleSelectState}
                />
              </div>

              {/* Detail Panel */}
              <div
                className={`bg-gray-900 rounded-xl p-4 transition-all duration-200 ${
                  selectedState ? "w-80 shrink-0" : "w-0 overflow-hidden p-0"
                }`}
              >
                {selectedState && (
                  <StateDetailPanel
                    state={selectedState}
                    onClose={() => setSelectedFips(null)}
                  />
                )}
              </div>
            </div>

            {/* Top markets summary */}
            {!selectedState && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                <p className="col-span-full text-xs text-gray-500 uppercase tracking-wider">
                  Top 5 markets by investment score
                </p>
                {states
                  .filter((s) => s.rank !== null)
                  .slice(0, 5)
                  .map((s) => (
                    <button
                      key={s.fips}
                      onClick={() => handleSelectState(s.fips)}
                      className="bg-gray-800 hover:bg-gray-700 rounded-lg p-3 text-left transition-colors"
                    >
                      <div className="text-xs text-gray-400">#{s.rank}</div>
                      <div className="font-semibold text-sm">{s.abbreviation}</div>
                      <div className="text-xs text-gray-400 truncate">{s.name}</div>
                      <div className="text-green-400 font-bold mt-1">
                        {s.investment_score?.toFixed(1)}
                      </div>
                    </button>
                  ))}
              </div>
            )}

            {/* Ranking Table */}
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
                All states — click a row to view details
              </p>
              <RankingTable
                states={states}
                selectedFips={selectedFips}
                onSelectState={handleSelectState}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
