import {
  MapPin,
  Package,
  Truck,
  Pencil,
  FileText,
  CircleCheck,
} from "lucide-react";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

function ContactReview({
  title,
  contact,
}) {
  return (
    <div className="contact-review-card">
      <div className="contact-review-label">
        <MapPin size={18} />
        {title}
      </div>

      <h3>{contact.name}</h3>

      <p>{contact.phone}</p>

      {contact.email && (
        <p>{contact.email}</p>
      )}

      <div className="contact-review-address">
        <p>{contact.address}</p>

        <p>
          {contact.city}, {contact.state}
        </p>

        <p>
          {contact.pincode}, India
        </p>
      </div>
    </div>
  );
}

export default function ReviewStep({
  booking,
  estimate,
  onEdit,
  confirmed,
  onConfirmChange,
}) {
  const parcel = booking.parcel;

  const dimensionsProvided =
    Number(parcel.length) > 0 &&
    Number(parcel.width) > 0 &&
    Number(parcel.height) > 0;

  return (
    <div className="booking-step-content">
      <div className="booking-subheading">
        <div>
          <h2>Review your shipment</h2>

          <p>
            Make sure everything is correct
            before confirming your booking.
          </p>
        </div>
      </div>

      <section className="surface-card booking-section">
        <div className="section-heading">
          <div>
            <h2>Pickup & delivery details</h2>

            <p>
              Confirm the contact information.
            </p>
          </div>

          <button
            type="button"
            className="text-link"
            onClick={() => onEdit(1)}
          >
            <Pencil size={15} />
            Edit
          </button>
        </div>

        <div className="booking-address-grid">
          <ContactReview
            title="Sender"
            contact={booking.sender}
          />

          <ContactReview
            title="Receiver"
            contact={booking.receiver}
          />
        </div>
      </section>

      <section className="surface-card booking-section">
        <div className="section-heading">
          <div className="booking-section-heading">
            <div className="section-icon theme-blue">
              <Package size={23} />
            </div>

            <div>
              <h2>Parcel details</h2>

              <p className="booking-muted">
                Package configuration
              </p>
            </div>
          </div>

          <button
            type="button"
            className="text-link"
            onClick={() => onEdit(2)}
          >
            <Pencil size={15} />
            Edit
          </button>
        </div>

        <div className="review-details-grid">
          {[
            ["Parcel type", parcel.type],
            ["Parcel size", parcel.size],
            ["Actual weight", `${parcel.weight} kg`],
            [
              "Dimensions",
              dimensionsProvided
                ? `${parcel.length} × ${parcel.width} × ${parcel.height} cm`
                : "Not provided",
            ],
            [
              "Chargeable weight",
              estimate
                ? `${estimate.chargeableWeight} kg`
                : "Calculating...",
            ],
            [
              "Shipping zone",
              estimate?.shippingZone || "—",
            ],
          ].map(([label, value]) => (
            <div
              className="review-detail"
              key={label}
            >
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>

        {parcel.description && (
          <div className="review-description">
            <FileText size={18} />

            <div>
              <strong>Parcel description</strong>

              <p>{parcel.description}</p>
            </div>
          </div>
        )}
      </section>

      <section className="surface-card booking-section">
        <div className="section-heading">
          <div className="booking-section-heading">
            <div className="section-icon theme-purple">
              <Truck size={23} />
            </div>

            <div>
              <h2>Delivery preferences</h2>

              <p className="booking-muted">
                Service and instructions
              </p>
            </div>
          </div>

          <button
            type="button"
            className="text-link"
            onClick={() => onEdit(2)}
          >
            <Pencil size={15} />
            Edit
          </button>
        </div>

        <div className="review-details-grid">
          <div className="review-detail">
            <span>Shipping service</span>
            <strong>
              {booking.deliveryOption}
            </strong>
          </div>

          <div className="review-detail">
            <span>Estimated delivery</span>
            <strong>
              {formatDate(
                estimate?.estimatedDelivery
              )}
            </strong>
          </div>

          <div className="review-detail">
            <span>Estimated shipping charge</span>
            <strong>
              {estimate
                ? formatCurrency(estimate.total)
                : "—"}
            </strong>
          </div>
        </div>

        <div className="review-description">
          <FileText size={18} />

          <div>
            <strong>Special instructions</strong>

            <p>
              {booking.deliveryInstructions ||
                "No additional instructions"}
            </p>
          </div>
        </div>
      </section>

      <section className="booking-confirmation-box">
        <CircleCheck size={24} />

        <label>
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) =>
              onConfirmChange(
                event.target.checked
              )
            }
          />

          <span>
            I confirm that the shipment details
            are correct and understand that
            this booking uses simulated
            shipping rates and delivery events.
          </span>
        </label>
      </section>
    </div>
  );
}