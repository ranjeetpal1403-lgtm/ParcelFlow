import {
  CalendarDays,
  Clock3,
  CircleCheck,
  CalendarX,
  TriangleAlert,
} from "lucide-react";

import {
  getDeliveryDateInformation,
} from "../../utils/trackingUtils";

import {
  formatDate,
  formatDateTime,
} from "../../utils/formatters";

export default function DeliveryEstimate({
  shipment,
}) {
  const dates =
    getDeliveryDateInformation(shipment);

  const delivered =
    shipment.status === "Delivered";

  const cancelled =
    shipment.status === "Cancelled";

  const delayed =
    shipment.status === "Delayed";

  let Icon = CalendarDays;
  let title = "Estimated delivery";
  let theme = "blue";
  let date = dates.estimatedDelivery;

  if (delivered) {
    Icon = CircleCheck;
    title = "Delivered on";
    theme = "green";
    date = dates.actualDelivery;
  } else if (cancelled) {
    Icon = CalendarX;
    title = "Delivery cancelled";
    theme = "red";
    date = null;
  } else if (
    delayed ||
    dates.overdue ||
    dates.isRevised
  ) {
    Icon = TriangleAlert;

    title = dates.isRevised
      ? "Revised delivery estimate"
      : "Estimated delivery";

    theme = "amber";
  }

  return (
    <section className="surface-card delivery-estimate-card">
      <div className="section-heading">
        <div>
          <h2>Delivery estimate</h2>

          <p>
            Expected arrival information
          </p>
        </div>
      </div>

      <div
        className={`eta-highlight tracking-theme-${theme}`}
      >
        <div className="eta-highlight-icon">
          <Icon size={26} />
        </div>

        <span>{title}</span>

        <strong>
          {cancelled
            ? "Not applicable"
            : formatDate(date)}
        </strong>

        {delivered && dates.actualDelivery && (
          <small>
            {formatDateTime(
              dates.actualDelivery
            )}
          </small>
        )}

        {!delivered && !cancelled && (
          <small>
            Simulated delivery estimate
          </small>
        )}
      </div>

      <div className="eta-detail-list">
        <div>
          <span>Booking date</span>

          <strong>
            {formatDate(
              shipment.createdAt
            )}
          </strong>
        </div>

        <div>
          <span>Original estimate</span>

          <strong>
            {formatDate(
              dates.originalEstimatedDelivery
            )}
          </strong>
        </div>

        {dates.isRevised &&
          !cancelled && (
            <div>
              <span>Revised estimate</span>

              <strong>
                {formatDate(
                  dates.estimatedDelivery
                )}
              </strong>
            </div>
          )}
      </div>

      {dates.isRevised &&
        !delivered &&
        !cancelled && (
          <div className="eta-notice eta-warning">
            <Clock3 size={18} />

            <p>
              The delivery estimate has
              been extended by approximately
              {" "}
              {dates.delayDays}
              {" "}
              day(s).
            </p>
          </div>
        )}

      {dates.overdue && (
        <div className="eta-notice eta-warning">
          <TriangleAlert size={18} />

          <p>
            The estimated delivery time
            has passed. Check the latest
            tracking events for updates.
          </p>
        </div>
      )}

      {delivered &&
        dates.actualDelivery &&
        dates.originalEstimatedDelivery && (
          <div
            className={`eta-notice ${
              dates.deliveredLate
                ? "eta-warning"
                : "eta-success"
            }`}
          >
            {dates.deliveredLate ? (
              <Clock3 size={18} />
            ) : (
              <CircleCheck size={18} />
            )}

            <p>
              {dates.deliveredLate
                ? "Delivered after the original estimated delivery time."
                : "Delivered within the original estimated delivery time."}
            </p>
          </div>
        )}

      {cancelled && (
        <p className="tracking-small-note">
          This shipment no longer has an
          active delivery estimate.
        </p>
      )}

      {!cancelled && !delivered && (
        <p className="tracking-small-note">
          Estimated delivery dates may
          change when a shipment encounters
          a simulated delivery exception.
        </p>
      )}
    </section>
  );
}