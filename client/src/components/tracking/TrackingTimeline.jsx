import { useState } from "react";

import {
  ClipboardCheck,
  PackageCheck,
  Warehouse,
  Truck,
  MapPin,
  CircleCheck,
  TriangleAlert,
  CircleX,
  History,
  ArrowDownUp,
  Clock3,
} from "lucide-react";

import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";

import {
  getTrackingHistory,
  getLatestTrackingEvent,
} from "../../utils/trackingUtils";

import {
  formatDateTime,
} from "../../utils/formatters";

const EVENT_ICONS = {
  Booked: ClipboardCheck,
  "Picked Up": PackageCheck,
  Sorting: Warehouse,
  "In Transit": Truck,
  "Out for Delivery": MapPin,
  Delivered: CircleCheck,
  Delayed: TriangleAlert,
  Cancelled: CircleX,
};

function getEventTheme(status) {
  if (status === "Delivered") {
    return "green";
  }

  if (status === "Delayed") {
    return "amber";
  }

  if (status === "Cancelled") {
    return "red";
  }

  return "blue";
}

export default function TrackingTimeline({
  shipment,
}) {
  const [newestFirst, setNewestFirst] =
    useState(true);

  const history =
    getTrackingHistory(shipment);

  const latest =
    getLatestTrackingEvent(shipment);

  const events = newestFirst
    ? [...history].reverse()
    : history;

  return (
    <section className="surface-card tracking-history-card">
      <div className="section-heading">
        <div>
          <h2>Tracking history</h2>

          <p>
            {history.length} recorded
            tracking event(s)
          </p>
        </div>

        <button
          className="btn btn-secondary timeline-sort-button"
          type="button"
          onClick={() =>
            setNewestFirst(
              (value) => !value
            )
          }
        >
          <ArrowDownUp size={16} />

          {newestFirst
            ? "Newest first"
            : "Oldest first"}
        </button>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon={History}
          title="No tracking activity yet"
          description="Tracking events will appear here as the shipment progresses."
        />
      ) : (
        <div className="advanced-timeline">
          {events.map((event, index) => {
            const Icon =
              EVENT_ICONS[event.status] ||
              PackageCheck;

            const theme =
              getEventTheme(event.status);

            const isLatest =
              event === latest;

            return (
              <article
                className={`tracking-event-card event-theme-${theme}`}
                key={
                  event._id ||
                  `${event.status}-${event.timestamp}-${index}`
                }
              >
                <div className="tracking-event-marker">
                  <Icon
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="tracking-event-content">
                  <div className="tracking-event-title">
                    <h3>
                      {event.status}
                    </h3>

                    {isLatest && (
                      <span className="latest-event-label">
                        Latest update
                      </span>
                    )}
                  </div>

                  <p>
                    {event.description ||
                      "Shipment status updated."}
                  </p>

                  <div className="tracking-event-meta">
                    <span>
                      <MapPin size={14} />

                      {event.location ||
                        "Location unavailable"}
                    </span>

                    <span>
                      <Clock3 size={14} />

                      {formatDateTime(
                        event.timestamp
                      )}
                    </span>
                  </div>

                  {[
                    "Delayed",
                    "Cancelled",
                    "Delivered",
                  ].includes(event.status) && (
                    <StatusBadge
                      status={event.status}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}