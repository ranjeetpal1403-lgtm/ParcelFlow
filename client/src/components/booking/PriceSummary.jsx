import {
  ReceiptText,
  MapPin,
  ArrowDown,
  Calculator,
  RefreshCw,
  CalendarDays,
  Info,
  ShieldCheck,
} from "lucide-react";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

export default function PriceSummary({
  booking,
  estimateState,
}) {
  const {
    estimate,
    loading,
    error,
    ready,
    retry,
  } = estimateState;

  const breakdown =
    estimate?.breakdown;

  const items = breakdown
    ? [
        [
          "Base shipping charge",
          breakdown.baseCharge,
        ],
        [
          "Weight charge",
          breakdown.weightCharge,
        ],
        [
          "Parcel size charge",
          breakdown.sizeCharge,
        ],
        [
          "Fragile handling",
          breakdown.fragileCharge,
        ],
      ]
    : [];

  return (
    <aside className="booking-summary-column">
      <section className="surface-card price-summary">
        <div className="booking-section-heading">
          <div className="section-icon theme-blue">
            <ReceiptText size={23} />
          </div>

          <div>
            <h2>Shipment summary</h2>

            <p className="booking-muted">
              Your estimated shipping costs
            </p>
          </div>
        </div>

        <div className="summary-route-card">
          <div className="summary-route-point">
            <MapPin
              size={19}
              className="route-origin-icon"
            />

            <div>
              <span>Pickup</span>

              <strong>
                {booking.sender.city ||
                  "Not selected"}
              </strong>

              {booking.sender.state && (
                <small>
                  {booking.sender.state}
                </small>
              )}
            </div>
          </div>

          <div className="summary-route-connector">
            <ArrowDown size={17} />
          </div>

          <div className="summary-route-point">
            <MapPin
              size={19}
              className="route-destination-icon"
            />

            <div>
              <span>Delivery</span>

              <strong>
                {booking.receiver.city ||
                  "Not selected"}
              </strong>

              {booking.receiver.state && (
                <small>
                  {booking.receiver.state}
                </small>
              )}
            </div>
          </div>
        </div>

        <div className="summary-detail-list">
          <div>
            <span>Delivery service</span>
            <strong>
              {booking.deliveryOption}
            </strong>
          </div>

          <div>
            <span>Parcel type</span>
            <strong>
              {booking.parcel.type || "—"}
            </strong>
          </div>

          <div>
            <span>Parcel size</span>
            <strong>
              {booking.parcel.size}
            </strong>
          </div>

          <div>
            <span>Actual weight</span>
            <strong>
              {booking.parcel.weight
                ? `${booking.parcel.weight} kg`
                : "—"}
            </strong>
          </div>
        </div>

        <div className="booking-divider" />

        {!ready && (
          <div className="price-placeholder">
            <Calculator size={30} />

            <strong>
              Your estimate will appear here
            </strong>

            <p>
              Complete the route and parcel details
              to calculate shipping charges.
            </p>
          </div>
        )}

        {loading && (
          <div
            className="price-placeholder"
            role="status"
          >
            <div className="spinner" />

            <strong>
              Calculating shipping charge...
            </strong>
          </div>
        )}

        {error && (
          <div className="price-error">
            <Info size={20} />

            <p>{error}</p>

            <button
              className="btn btn-secondary"
              type="button"
              onClick={retry}
            >
              <RefreshCw size={15} />
              Retry estimate
            </button>
          </div>
        )}

        {estimate && (
          <>
            <div className="summary-detail-list">
              <div>
                <span>Shipping zone</span>
                <strong>
                  {estimate.shippingZone}
                </strong>
              </div>

              <div>
                <span>Volumetric weight</span>
                <strong>
                  {estimate.volumetricWeight} kg
                </strong>
              </div>

              <div>
                <span>Chargeable weight</span>
                <strong>
                  {estimate.chargeableWeight} kg
                </strong>
              </div>
            </div>

            <div className="booking-divider" />

            <div className="price-breakdown">
              <h3>Price breakdown</h3>

              {items.map(([label, amount]) => (
                <div key={label}>
                  <span>{label}</span>

                  <strong>
                    {formatCurrency(amount)}
                  </strong>
                </div>
              ))}

              <div>
                <span>Service multiplier</span>

                <strong>
                  {breakdown.serviceMultiplier}×
                </strong>
              </div>
            </div>

            <div
              className="price-total-box"
              aria-live="polite"
            >
              <span>
                Estimated shipping charge
              </span>

              <strong>
                {formatCurrency(estimate.total)}
              </strong>

              <small>
                Sample tariff in Indian rupees
              </small>
            </div>

            <div className="summary-eta">
              <CalendarDays size={22} />

              <div>
                <span>
                  Estimated delivery window
                </span>

                <strong>
                  {estimate.estimatedDeliveryDays.min ===
                  estimate.estimatedDeliveryDays.max
                    ? `${estimate.estimatedDeliveryDays.min} day(s)`
                    : `${estimate.estimatedDeliveryDays.min}–${estimate.estimatedDeliveryDays.max} days`}
                </strong>

                <small>
                  Expected by{" "}
                  {formatDate(
                    estimate.estimatedDelivery
                  )}
                </small>
              </div>
            </div>
          </>
        )}

        <p className="booking-small-note">
          Final charges are calculated by
          the server when your shipment
          is booked.
        </p>
      </section>

      <div className="booking-summary-note">
        <ShieldCheck size={20} />

        <div>
          <strong>No online payment required</strong>

          <p>
            ParcelFlow uses simulated shipping
            rates for academic demonstration.
          </p>
        </div>
      </div>
    </aside>
  );
}