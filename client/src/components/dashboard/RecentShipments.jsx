import {
  ArrowRight,
  Package,
  ChevronRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";

import {
  formatCurrency,
  formatDate,
  getRoute,
} from "../../utils/formatters";

export default function RecentShipments({
  shipments = [],
}) {
  return (
    <section className="surface-card table-card">
      <div className="section-heading table-heading">
        <div>
          <h2>Recent shipments</h2>

          <p>
            Your latest booked and updated parcels.
          </p>
        </div>

        <Link
          to="/operations"
          className="text-link"
        >
          View all
          <ArrowRight size={17} />
        </Link>
      </div>

      {shipments.length === 0 ? (
        <EmptyState
          title="No shipments yet"
          description="Book your first parcel to start tracking deliveries."
          action={
            <Link
              className="btn btn-primary"
              to="/booking"
            >
              Book shipment
            </Link>
          }
        />
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tracking number</th>
                <th>Route</th>
                <th>Service</th>
                <th>Status</th>
                <th>Charge</th>
                <th>Estimated delivery</th>
                <th>
                  <span className="sr-only">
                    Action
                  </span>
                </th>
              </tr>
            </thead>

            <tbody>
              {shipments.map((shipment) => (
                <tr key={shipment._id}>
                  <td>
                    <Link
                      to={`/tracking?number=${encodeURIComponent(
                        shipment.trackingNumber
                      )}`}
                      className="shipment-id"
                    >
                      <span className="table-package-icon">
                        <Package size={17} />
                      </span>

                      <span>
                        {shipment.trackingNumber}
                      </span>
                    </Link>
                  </td>

                  <td>{getRoute(shipment)}</td>

                  <td>
                    {shipment.deliveryOption}
                  </td>

                  <td>
                    <StatusBadge
                      status={shipment.status}
                    />
                  </td>

                  <td className="table-charge">
                    {formatCurrency(
                      shipment.shippingCharge
                    )}
                  </td>

                  <td>
                    {formatDate(
                      shipment.estimatedDelivery
                    )}
                  </td>

                  <td>
                    <Link
                      className="icon-button"
                      aria-label={`Track ${shipment.trackingNumber}`}
                      to={`/tracking?number=${encodeURIComponent(
                        shipment.trackingNumber
                      )}`}
                    >
                      <ChevronRight size={18} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}