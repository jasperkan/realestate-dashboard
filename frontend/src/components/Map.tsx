import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { interpolateRdYlGn } from "d3-scale-chromatic";
import type { StateMetrics, MetricKey } from "../types";
import { METRIC_CONFIG, getMetricValue } from "../config/metrics";

const GEO_URL = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

interface Props {
  states: StateMetrics[];
  selectedMetric: MetricKey;
  selectedFips: string | null;
  onSelectState: (fips: string) => void;
}

export default function USMap({ states, selectedMetric, selectedFips, onSelectState }: Props) {
  const config = METRIC_CONFIG[selectedMetric];
  const stateMap = new globalThis.Map(states.map((s) => [s.fips, s]));

  const values = states
    .map((s) => getMetricValue(s, selectedMetric))
    .filter((v): v is number => v !== null);

  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values) : 1;

  const toColor = (state: StateMetrics): string => {
    const val = getMetricValue(state, selectedMetric);
    if (val === null) return "#374151"; // gray-700 for missing data

    const norm = maxVal === minVal ? 0.5 : (val - minVal) / (maxVal - minVal);
    const t = config.higherIsBetter ? norm : 1 - norm;
    return interpolateRdYlGn(t);
  };

  return (
    <div className="w-full">
      <ComposableMap
        projection="geoAlbersUsa"
        className="w-full h-full"
        style={{ width: "100%", height: "auto" }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const fips = String(geo.id).padStart(2, "0");
              const state = stateMap.get(fips);
              const isSelected = fips === selectedFips;

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={state ? toColor(state) : "#374151"}
                  stroke={isSelected ? "#ffffff" : "#1f2937"}
                  strokeWidth={isSelected ? 2 : 0.5}
                  onClick={() => state && onSelectState(fips)}
                  style={{
                    default: { outline: "none", cursor: state ? "pointer" : "default" },
                    hover: { outline: "none", opacity: 0.85, cursor: state ? "pointer" : "default" },
                    pressed: { outline: "none" },
                  }}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-2 px-2">
        <span className="text-xs text-gray-400">
          {config.higherIsBetter ? "Worse" : "Better"}
        </span>
        <div
          className="flex-1 h-2 rounded"
          style={{
            background: `linear-gradient(to right, ${
              config.higherIsBetter
                ? "rgb(215,48,39), rgb(255,255,191), rgb(26,152,80)"
                : "rgb(26,152,80), rgb(255,255,191), rgb(215,48,39)"
            })`,
          }}
        />
        <span className="text-xs text-gray-400">
          {config.higherIsBetter ? "Better" : "Worse"}
        </span>
      </div>
      <div className="flex justify-between px-2 mt-0.5">
        <span className="text-xs text-gray-500">
          {values.length ? config.format(minVal) : "—"}
        </span>
        <span className="text-xs text-gray-500">
          {values.length ? config.format(maxVal) : "—"}
        </span>
      </div>
    </div>
  );
}
