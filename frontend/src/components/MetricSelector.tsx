import { METRIC_CONFIG, METRIC_KEYS } from "../config/metrics";
import type { MetricKey } from "../types";

interface Props {
  selected: MetricKey;
  onChange: (key: MetricKey) => void;
}

export default function MetricSelector({ selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {METRIC_KEYS.map((key) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            selected === key
              ? "bg-blue-600 text-white"
              : "bg-gray-800 text-gray-300 hover:bg-gray-700"
          }`}
        >
          {METRIC_CONFIG[key].label}
        </button>
      ))}
    </div>
  );
}
