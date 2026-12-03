import {
  CalendarDays,
  RefreshCw,
  Download,
  Clock3,
} from "lucide-react";

import {
  INSIGHT_RANGES,
} from "../../data/insights";

import {
  formatGeneratedAt,
  getPeriodLabel,
} from "../../utils/insightsUtils";

export default function InsightsFilters({
  range,
  onRangeChange,
  onRefresh,
  onExport,
  data,
  busy,
}) {
  return (
    <section className="surface-card insights-filters">
      <div className="insights-filter-information">
        <div className="section-icon theme-purple">
          <CalendarDays size={23} />
        </div>

        <div>
          <h2>Analysis period</h2>

          <p>
            {data
              ? getPeriodLabel(data.period)
              : "Select a booking date range"}
          </p>
        </div>
      </div>

      <div className="insights-filter-actions">
        <select
          className="operations-select insights-range-select"
          aria-label="Analytics date range"
          value={range}
          onChange={(event) =>
            onRangeChange(
              event.target.value
            )
          }
        >
          {INSIGHT_RANGES.map((item) => (
            <option
              key={item.value}
              value={item.value}
            >
              {item.label}
            </option>
          ))}
        </select>

        <button
          className="btn btn-secondary"
          type="button"
          onClick={onRefresh}
          disabled={busy}
        >
          <RefreshCw
            size={17}
            className={
              busy
                ? "rotate-animation"
                : ""
            }
          />

          Refresh
        </button>

        <button
          className="btn btn-primary"
          type="button"
          onClick={onExport}
          disabled={!data || busy}
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {data && (
        <div className="insights-filter-footer">
          <Clock3 size={14} />

          <span>
            Last generated:
            {" "}
            {formatGeneratedAt(
              data.generatedAt
            )}
            {" "}IST
          </span>
        </div>
      )}
    </section>
  );
}