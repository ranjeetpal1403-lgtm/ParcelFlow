import {
  TriangleAlert,
  CircleX,
  Clock3,
} from "lucide-react";

import {
  getDeliveryDateInformation,
  getLatestTrackingEvent,
} from "../../utils/trackingUtils";

import {
  formatDate,
  formatDateTime,
} from "../../utils/formatters";

export default function TrackingException({
  shipment,
}) {
  const dates =
    getDeliveryDateInformation(shipment);

  const latest =
    getLatestTrackingEvent(shipment);

  if (shipment.status === "Cancelled") {
    return (
      <section
        className="tracking-exception exception-cancelled"
        role="status"
      >
        <div className="tracking-exception-icon">
          <CircleX size={27} />
        </div>

        <div>
          <h3>Shipment cancelled</h3>

          <p>
            {latest?.status === "Cancelled"
              ? latest.description
              : "This shipment is no longer active."}
          </p>

          {latest?.timestamp && (
            <small>
              Recorded on{" "}
              {formatDateTime(
                latest.timestamp
              )}
            </small>
          )}
        </div>
      </section>
    );
  }

  if (shipment.status === "Delayed") {
    return (
      <section
        className="tracking-exception exception-delayed"
        role="status"
      >
        <div className="tracking-exception-icon">
          <TriangleAlert size={27} />
        </div>

        <div>
          <h3>Delivery exception detected</h3>

          <p>
            {shipment.exceptionReason ||
              "The shipment is experiencing a delivery delay."}
          </p>

          {dates.estimatedDelivery && (
            <small>
              Current expected delivery:
              {" "}
              {formatDate(
                dates.estimatedDelivery
              )}
            </small>
          )}
        </div>
      </section>
    );
  }

  if (dates.overdue) {
    return (
      <section
        className="tracking-exception exception-delayed"
        role="status"
      >
        <div className="tracking-exception-icon">
          <Clock3 size={27} />
        </div>

        <div>
          <h3>Estimated delivery time passed</h3>

          <p>
            The shipment remains active,
            but its expected delivery time
            has passed. A new estimate has
            not yet been recorded.
          </p>
        </div>
      </section>
    );
  }

  return null;
}