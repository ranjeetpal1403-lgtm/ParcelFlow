import {
  Package,
  Truck,
  MapPin,
  Copy,
  Share2,
  CircleCheck,
  TriangleAlert,
  CircleX,
  Warehouse,
} from "lucide-react";

import toast from "react-hot-toast";

import StatusBadge from "../common/StatusBadge";

import {
  getStatusInformation,
  getLatestTrackingEvent,
  createTrackingLink,
} from "../../utils/trackingUtils";

import {
  formatDateTime,
} from "../../utils/formatters";

const STATUS_ICONS = {
  Booked: Package,
  "Picked Up": Package,
  Sorting: Warehouse,
  "In Transit": Truck,
  "Out for Delivery": Truck,
  Delivered: CircleCheck,
  Delayed: TriangleAlert,
  Cancelled: CircleX,
};

export default function TrackingOverview({
  shipment,
}) {
  const information =
    getStatusInformation(shipment.status);

  const latestEvent =
    getLatestTrackingEvent(shipment);

  const StatusIcon =
    STATUS_ICONS[shipment.status] ||
    Package;

  async function copyTrackingNumber() {
    try {
      await navigator.clipboard.writeText(
        shipment.trackingNumber
      );

      toast.success(
        "Tracking number copied."
      );
    } catch {
      toast.error(
        "Unable to copy automatically. Select the tracking number manually."
      );
    }
  }

  async function shareTrackingLink() {
    const url = createTrackingLink(
      shipment.trackingNumber
    );

    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title: "ParcelFlow shipment",
          text:
            `Track shipment ${shipment.trackingNumber}`,
          url,
        });

        return;
      }

      await navigator.clipboard.writeText(url);

      toast.success(
        "Tracking link copied."
      );
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }

      toast.error(
        "Unable to share automatically. Copy the page URL from your browser."
      );
    }
  }

  return (
    <section className="surface-card advanced-tracking-overview">
      <div className="tracking-overview-top">
        <div className="tracking-number-group">
          <p className="eyebrow">
            TRACKING NUMBER
          </p>

          <h2>
            {shipment.trackingNumber}
          </h2>
        </div>

        <div className="tracking-overview-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={copyTrackingNumber}
          >
            <Copy size={16} />
            Copy ID
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={shareTrackingLink}
          >
            <Share2 size={16} />
            Share
          </button>
        </div>
      </div>

      <div
        className={`tracking-status-hero tracking-theme-${information.theme}`}
      >
        <div className="tracking-status-icon">
          <StatusIcon
            size={35}
            strokeWidth={1.8}
          />
        </div>

        <div className="tracking-status-copy">
          <StatusBadge
            status={shipment.status}
          />

          <h3>
            {information.title}
          </h3>

          <p>
            {information.description}
          </p>
        </div>
      </div>

      <div className="advanced-route-card">
        <div className="advanced-route-point">
          <div className="route-point-icon origin-point">
            <MapPin size={22} />
          </div>

          <span>ORIGIN</span>

          <strong>
            {shipment.sender?.city ||
              "Unknown"}
          </strong>

          <small>
            {shipment.sender?.state || "—"}
          </small>
        </div>

        <div className="advanced-route-connection">
          <span />

          <div className="route-truck-icon">
            <Truck size={27} />
          </div>

          <span />
        </div>

        <div className="advanced-route-point destination-point">
          <div className="route-point-icon destination-icon">
            <MapPin size={22} />
          </div>

          <span>DESTINATION</span>

          <strong>
            {shipment.receiver?.city ||
              "Unknown"}
          </strong>

          <small>
            {shipment.receiver?.state || "—"}
          </small>
        </div>
      </div>

      <div className="latest-location">
        <MapPin size={20} />

        <div>
          <span>
            Latest recorded location
          </span>

          <strong>
            {latestEvent?.location ||
              "Location not recorded"}
          </strong>

          <small>
            {formatDateTime(
              latestEvent?.timestamp
            )}
          </small>
        </div>
      </div>

      <p className="tracking-small-note">
        Locations are simulated tracking
        checkpoints, not live GPS positions.
      </p>
    </section>
  );
}