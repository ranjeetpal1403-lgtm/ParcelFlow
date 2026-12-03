import {
  TriangleAlert,
  Clock3,
  CircleCheck,
  ArrowRight,
  MapPin,
} from "lucide-react";

import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";

import {
  hasDeliveryException,
  isOverdueShipment,
} from "../../utils/operationsUtils";

import {
  formatDate,
  getRoute,
} from "../../utils/formatters";

export default function ExceptionsPanel({
  shipments,
  onManage,
}) {
  const exceptions = shipments
    .filter(hasDeliveryException)
    .sort((a, b) => {
      const first =
        new Date(a.estimatedDelivery).getTime() ||
        Number.MAX_SAFE_INTEGER;

      const second =
        new Date(b.estimatedDelivery).getTime() ||
        Number.MAX_SAFE_INTEGER;

      return first - second;
    });

  const delayed = exceptions.filter(
    (item) =>
      item.status === "Delayed"
  ).length;

  const overdue = exceptions.filter(
    isOverdueShipment
  ).length;

  return (
    <div className="operations-exceptions">
      <div className="operations-section-toolbar">
        <div>
          <h2>Delivery exceptions</h2>

          <p>
            Review shipments requiring
            operational attention.
          </p>
        </div>
      </div>

      <div className="exception-stat-grid">
        <article className="surface-card exception-stat-card">
          <div className="section-icon theme-amber">
            <TriangleAlert size={23} />
          </div>

          <div>
            <span>Delayed shipments</span>

            <strong>{delayed}</strong>
          </div>
        </article>

        <article className="surface-card exception-stat-card">
          <div className="section-icon theme-purple">
            <Clock3 size={23} />
          </div>

          <div>
            <span>Overdue shipments</span>

            <strong>{overdue}</strong>
          </div>
        </article>
      </div>

      {exceptions.length === 0 ? (
        <section className="surface-card">
          <EmptyState
            icon={CircleCheck}
            title="No active delivery exceptions"
            description="There are no delayed or overdue shipments requiring attention."
          />
        </section>
      ) : (
        <div className="exception-list">
          {exceptions.map((shipment) => {
            const overdueShipment =
              isOverdueShipment(shipment);

            return (
              <article
                className="surface-card exception-management-card"
                key={shipment._id}
              >
                <div className="exception-management-main">
                  <div className="section-icon theme-amber">
                    <TriangleAlert size={23} />
                  </div>

                  <div>
                    <div className="exception-management-title">
                      <h3>
                        {shipment.trackingNumber}
                      </h3>

                      <StatusBadge
                        status={shipment.status}
                      />

                      {overdueShipment && (
                        <span className="overdue-label">
                          Overdue
                        </span>
                      )}
                    </div>

                    <div className="exception-management-route">
                      <MapPin size={15} />
                      {getRoute(shipment)}
                    </div>

                    <p>
                      {shipment.exceptionReason ||
                        "The expected delivery time has passed."}
                    </p>
                  </div>
                </div>

                <div className="exception-management-dates">
                  <div>
                    <span>Original estimate</span>

                    <strong>
                      {formatDate(
                        shipment.originalEstimatedDelivery
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Current estimate</span>

                    <strong>
                      {formatDate(
                        shipment.estimatedDelivery
                      )}
                    </strong>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() =>
                      onManage(shipment._id)
                    }
                  >
                    Manage shipment
                    <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="booking-info-strip">
        <Clock3 size={19} />

        <p>
          Overdue shipments are identified
          using their estimated delivery
          timestamps. Delayed shipments may
          resume through an allowed backend
          status transition.
        </p>
      </div>
    </div>
  );
}