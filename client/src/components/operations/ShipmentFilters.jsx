import {
  Search,
  ListFilter,
  RotateCcw,
} from "lucide-react";

import {
  SHIPMENT_STATUSES,
  SERVICE_OPTIONS,
} from "../../data/operations";

export default function ShipmentFilters({
  filters,
  onChange,
  onReset,
  resultCount,
}) {
  return (
    <div className="operations-filters">
      <div className="operations-filter-heading">
        <div>
          <h2>Shipment directory</h2>

          <p>
            {resultCount} matching shipment(s)
          </p>
        </div>

        <button
          type="button"
          className="text-link"
          onClick={onReset}
        >
          <RotateCcw size={15} />
          Reset filters
        </button>
      </div>

      <div className="operations-filter-grid">
        <div className="operations-search">
          <Search size={19} />

          <input
            value={filters.search}
            onChange={(event) =>
              onChange(
                "search",
                event.target.value
              )
            }
            placeholder="Tracking ID, customer or city..."
            aria-label="Search shipments"
          />
        </div>

        <select
          className="operations-select"
          aria-label="Filter by shipment status"
          value={filters.status}
          onChange={(event) =>
            onChange(
              "status",
              event.target.value
            )
          }
        >
          <option value="All">
            All statuses
          </option>

          {SHIPMENT_STATUSES.map(
            (status) => (
              <option
                key={status}
                value={status}
              >
                {status}
              </option>
            )
          )}
        </select>

        <select
          className="operations-select"
          aria-label="Filter by delivery service"
          value={filters.service}
          onChange={(event) =>
            onChange(
              "service",
              event.target.value
            )
          }
        >
          <option value="All">
            All services
          </option>

          {SERVICE_OPTIONS.map(
            (service) => (
              <option
                key={service}
                value={service}
              >
                {service}
              </option>
            )
          )}
        </select>

        <div className="operations-sort">
          <ListFilter size={17} />

          <select
            className="operations-select"
            aria-label="Sort shipments"
            value={filters.sort}
            onChange={(event) =>
              onChange(
                "sort",
                event.target.value
              )
            }
          >
            <option value="newest">
              Newest first
            </option>

            <option value="oldest">
              Oldest first
            </option>

            <option value="highest-charge">
              Highest charge
            </option>
          </select>
        </div>
      </div>
    </div>
  );
}