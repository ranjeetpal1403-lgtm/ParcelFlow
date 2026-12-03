import {
  Package,
  Eye,
  ExternalLink,
  SearchX,
  TriangleAlert,
} from "lucide-react";

import { Link } from "react-router-dom";

import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";

import {
  formatCurrency,
  formatDate,
  getRoute,
} from "../../utils/formatters";

import {
  isOverdueShipment,
} from "../../utils/operationsUtils";

export default function ShipmentTable({
  shipments,
  onManage,
}) {
  if (!shipments.length) {
    return (
      <EmptyState
        icon={SearchX}
        title="No matching shipments"
        description="Try changing the search term or clearing the selected filters."
      />
    );
  }

  return (
    <div className="table-scroll">
      <table className="data-table operations-table">
        <thead>
          <tr>
            <th>Tracking number</th>
            <th>Customer / Route</th>
            <th>Service</th>
            <th>Status</th>
            <th>Charge</th>
            <th>Booked on</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {shipments.map((shipment) => (
            <tr key={shipment._id}>
              <td>
                <div className="operations-id-cell">
                  <span className="table-package-icon">
                    <Package size={18} />
                  </span>

                  <div>
                    <strong>
                      {shipment.trackingNumber}
                    </strong>

                    <small>
                      {shipment.parcel?.type || "Parcel"}
                    </small>
                  </div>
                </div>
              </td>

              <td>
                <div className="operations-customer-cell">
                  <strong>
                    {shipment.sender?.name ||
                      "Customer"}
                  </strong>

                  <small>
                    {getRoute(shipment)}
                  </small>
                </div>
              </td>

              <td>
                {shipment.deliveryOption}
              </td>

              <td>
                <div className="operations-status-cell">
                  <StatusBadge
                    status={shipment.status}
                  />

                  {isOverdueShipment(
                    shipment
                  ) && (
                    <small className="overdue-label">
                      <TriangleAlert size={12} />
                      Overdue
                    </small>
                  )}
                </div>
              </td>

              <td className="table-charge">
                {formatCurrency(
                  shipment.shippingCharge
                )}
              </td>

              <td>
                {formatDate(
                  shipment.createdAt
                )}
              </td>

              <td>
                <div className="operations-row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary manage-button"
                    onClick={() =>
                      onManage(shipment._id)
                    }
                  >
                    <Eye size={15} />
                    Manage
                  </button>

                  <Link
                    className="icon-button"
                    title="Track shipment"
                    aria-label={
                      `Track ${shipment.trackingNumber}`
                    }
                    to={
                      `/tracking?number=${encodeURIComponent(
                        shipment.trackingNumber
                      )}`
                    }
                  >
                    <ExternalLink size={17} />
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}