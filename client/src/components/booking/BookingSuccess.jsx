import {
  Check,
  Copy,
  ArrowRight,
  Plus,
  Package,
  MapPin,
  CalendarDays,
  LayoutDashboard,
} from "lucide-react";

import { Link } from "react-router-dom";

import toast from "react-hot-toast";

import StatusBadge from "../common/StatusBadge";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

export default function BookingSuccess({
  shipment,
  onBookAnother,
}) {
  async function copyTrackingNumber() {
    try {
      await navigator.clipboard.writeText(
        shipment.trackingNumber
      );

      toast.success(
        "Tracking number copied!"
      );
    } catch {
      toast.error(
        "Unable to copy automatically. Select the tracking number manually."
      );
    }
  }

  return (
    <section className="surface-card booking-success">
      <div className="booking-success-icon">
        <Check size={42} strokeWidth={2.5} />
      </div>

      <p className="eyebrow">
        BOOKING CONFIRMED
      </p>

      <h2>
        Shipment booked successfully!
      </h2>

      <p className="booking-success-description">
        Your shipment has been created.
        Use the tracking number below to
        follow its delivery journey.
      </p>

      <div className="success-tracking-number">
        <div>
          <span>Your tracking number</span>

          <strong>
            {shipment.trackingNumber}
          </strong>
        </div>

        <button
          className="btn btn-secondary"
          type="button"
          onClick={copyTrackingNumber}
        >
          <Copy size={17} />
          Copy
        </button>
      </div>

      <div className="success-status">
        <StatusBadge
          status={shipment.status}
        />

        <span>
          Shipment saved to your workspace
        </span>
      </div>

      <div className="success-route">
        <div>
          <MapPin size={21} />

          <span>Origin</span>

          <strong>
            {shipment.sender.city}
          </strong>
        </div>

        <div className="success-route-line">
          <ArrowRight size={22} />
        </div>

        <div>
          <MapPin size={21} />

          <span>Destination</span>

          <strong>
            {shipment.receiver.city}
          </strong>
        </div>
      </div>

      <div className="success-detail-grid">
        <div>
          <Package size={22} />

          <span>Delivery service</span>

          <strong>
            {shipment.deliveryOption}
          </strong>
        </div>

        <div>
          <CalendarDays size={22} />

          <span>Estimated delivery</span>

          <strong>
            {formatDate(
              shipment.estimatedDelivery
            )}
          </strong>
        </div>

        <div>
          <span className="success-rupee-icon">
            ₹
          </span>

          <span>Shipping charge</span>

          <strong>
            {formatCurrency(
              shipment.shippingCharge
            )}
          </strong>
        </div>
      </div>

      <div className="success-actions">
        <Link
          className="btn btn-primary"
          to={`/tracking?number=${encodeURIComponent(
            shipment.trackingNumber
          )}`}
        >
          Track shipment
          <ArrowRight size={17} />
        </Link>

        <button
          className="btn btn-secondary"
          type="button"
          onClick={onBookAnother}
        >
          <Plus size={18} />
          Book another
        </button>

        <Link
          className="text-link"
          to="/"
        >
          <LayoutDashboard size={17} />
          Return to dashboard
        </Link>
      </div>
    </section>
  );
}