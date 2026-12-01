import {
  ClipboardCheck,
  PackageCheck,
  Warehouse,
  Truck,
  MapPin,
  CircleCheck,
  Check,
  TriangleAlert,
  CircleX,
  Route,
} from "lucide-react";

import {
  getDeliveryStages,
  getDeliveryProgress,
  getStageStateLabel,
} from "../../utils/trackingUtils";

import {
  formatDateTime,
} from "../../utils/formatters";

const STAGE_ICONS = {
  clipboard: ClipboardCheck,
  package: PackageCheck,
  warehouse: Warehouse,
  truck: Truck,
  map: MapPin,
  check: CircleCheck,
};

export default function DeliveryProgress({
  shipment,
}) {
  const stages =
    getDeliveryStages(shipment);

  const progress =
    getDeliveryProgress(shipment);

  const cancelled =
    shipment.status === "Cancelled";

  const delayed =
    shipment.status === "Delayed";

  return (
    <section className="surface-card delivery-progress-card">
      <div className="section-heading">
        <div>
          <h2>Delivery journey</h2>

          <p>
            Follow your shipment through
            each delivery checkpoint.
          </p>
        </div>

        <div className="section-icon theme-blue">
          <Route size={22} />
        </div>
      </div>

      <div className="milestone-summary">
        <div>
          <span>Milestone progress</span>

          <strong>
            {cancelled
              ? "Cancelled"
              : `${progress}%`}
          </strong>
        </div>

        <span className="milestone-caption">
          {cancelled
            ? "Shipment no longer active"
            : delayed
              ? "Progress temporarily interrupted"
              : shipment.status === "Delivered"
                ? "Journey completed"
                : shipment.status}
        </span>
      </div>

      <div
        className={[
          "milestone-progress-track",
          delayed ? "milestone-delayed" : "",
          cancelled ? "milestone-cancelled" : "",
        ].join(" ")}
        role="progressbar"
        aria-label="Delivery milestone progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div
          className="milestone-progress-fill"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>

      <div className="delivery-stages">
        {stages.map((stage) => {
          const Icon =
            STAGE_ICONS[stage.icon] ||
            PackageCheck;

          return (
            <article
              className={`delivery-stage stage-${stage.state}`}
              key={stage.status}
            >
              <div className="delivery-stage-icon">
                {stage.state === "completed" ? (
                  <Check size={23} />
                ) : stage.state === "delayed" ? (
                  <TriangleAlert size={23} />
                ) : stage.state === "cancelled" ? (
                  <CircleX size={22} />
                ) : (
                  <Icon size={23} />
                )}
              </div>

              <div className="delivery-stage-details">
                <h3>{stage.label}</h3>

                <span className="stage-state-label">
                  {getStageStateLabel(
                    stage.state
                  )}
                </span>

                <p>
                  {stage.description}
                </p>

                {stage.timestamp && (
                  <small>
                    {formatDateTime(
                      stage.timestamp
                    )}
                  </small>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <p className="tracking-small-note">
        Progress is based on recorded
        delivery milestones, not physical
        distance or elapsed delivery time.
      </p>
    </section>
  );
}