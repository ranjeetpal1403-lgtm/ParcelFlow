import {
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  Package,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";

import StatusBadge from "../common/StatusBadge";
import LoadingState from "../common/LoadingState";
import ErrorState from "../common/ErrorState";

import StatusUpdateForm from "./StatusUpdateForm";
import DeliveryInstructionsForm from "./DeliveryInstructionsForm";

import {
  shipmentService,
} from "../../services/shipmentService";

import {
  getApiError,
} from "../../services/api";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

function ContactDetails({
  title,
  contact,
}) {
  return (
    <div className="operation-contact-card">
      <div className="contact-review-label">
        <MapPin size={18} />
        {title}
      </div>

      <h3>
        {contact?.name || "Not available"}
      </h3>

      <p>{contact?.phone || "—"}</p>

      <p>{contact?.email || "—"}</p>

      <div className="contact-review-address">
        <p>{contact?.address || "—"}</p>

        <p>
          {contact?.city},
          {" "}
          {contact?.state}
        </p>

        <p>{contact?.pincode}</p>
      </div>
    </div>
  );
}

export default function ShipmentDetails({
  shipmentId,
  onClose,
  onShipmentChanged,
}) {
  const [result, setResult] =
    useState(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [busy, setBusy] =
    useState(false);

  useEffect(() => {
    let active = true;

    shipmentService
      .getById(shipmentId)
      .then((response) => {
        if (!active) {
          return;
        }

        setResult({
          shipment: response.data,

          allowedStatuses:
            response.allowedNextStatuses ??
            response.data?.allowedNextStatuses ??
            [],

          error: "",
        });
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        setResult({
          shipment: null,
          allowedStatuses: [],
          error: getApiError(error),
        });
      });

    return () => {
      active = false;
    };
  }, [shipmentId, refreshKey]);

  function refreshDetails() {
    setResult(null);

    setRefreshKey(
      (value) => value + 1
    );
  }

  function handleUpdated(response) {
    if (response?.data?._id) {
      onShipmentChanged(
        response.data
      );
    }

    refreshDetails();
  }

  const shipment = result?.shipment;

  return (
    <div className="operations-details-view">
      <div className="operations-detail-toolbar">
        <button
          className="btn btn-secondary"
          type="button"
          onClick={onClose}
          disabled={busy}
        >
          <ArrowLeft size={17} />
          Back to operations
        </button>

        <button
          className="btn btn-secondary"
          type="button"
          onClick={refreshDetails}
          disabled={busy || !result}
        >
          <RefreshCw size={16} />
          Refresh details
        </button>
      </div>

      {!result && (
        <section className="surface-card">
          <LoadingState
            message="Retrieving shipment details..."
          />
        </section>
      )}

      {result?.error && (
        <section className="surface-card">
          <ErrorState
            message={result.error}
            onRetry={refreshDetails}
          />
        </section>
      )}

      {shipment && (
        <>
          <section className="surface-card operations-detail-hero">
            <div>
              <p className="eyebrow">
                SHIPMENT MANAGEMENT
              </p>

              <h2>
                {shipment.trackingNumber}
              </h2>

              <p>
                Booked on{" "}
                {formatDate(
                  shipment.createdAt
                )}
              </p>
            </div>

            <div className="operations-detail-hero-actions">
              <StatusBadge
                status={shipment.status}
              />

              <Link
                className="btn btn-primary"
                to={
                  `/tracking?number=${encodeURIComponent(
                    shipment.trackingNumber
                  )}`
                }
              >
                Track parcel
                <ExternalLink size={16} />
              </Link>
            </div>
          </section>

          {shipment.status === "Delayed" && (
            <div className="tracking-exception exception-delayed">
              <TriangleAlert size={25} />

              <div>
                <h3>Active delivery exception</h3>

                <p>
                  {shipment.exceptionReason ||
                    "A delay has been recorded."}
                </p>
              </div>
            </div>
          )}

          <div className="operations-detail-grid">
            <div className="operations-detail-column">
              <section className="surface-card operation-form-card">
                <div className="section-heading">
                  <div>
                    <h2>Customer information</h2>

                    <p>
                      Pickup and delivery contacts
                    </p>
                  </div>
                </div>

                <div className="operations-contact-grid">
                  <ContactDetails
                    title="Sender"
                    contact={shipment.sender}
                  />

                  <ContactDetails
                    title="Receiver"
                    contact={shipment.receiver}
                  />
                </div>
              </section>

              <section className="surface-card operation-form-card">
                <div className="booking-section-heading">
                  <div className="section-icon theme-blue">
                    <Package size={23} />
                  </div>

                  <div>
                    <h2>Parcel information</h2>

                    <p className="booking-muted">
                      Shipment configuration
                    </p>
                  </div>
                </div>

                <div className="review-details-grid">
                  {[
                    [
                      "Parcel type",
                      shipment.parcel?.type,
                    ],
                    [
                      "Size",
                      shipment.parcel?.size,
                    ],
                    [
                      "Weight",
                      shipment.parcel?.weight != null
                        ? `${shipment.parcel.weight} kg`
                        : "—",
                    ],
                    [
                      "Dimensions",
                      shipment.parcel?.length > 0
                        ? `${shipment.parcel.length} × ${shipment.parcel.width} × ${shipment.parcel.height} cm`
                        : "Not provided",
                    ],
                    [
                      "Shipping service",
                      shipment.deliveryOption,
                    ],
                    [
                      "Shipping zone",
                      shipment.shippingZone,
                    ],
                    [
                      "Shipping charge",
                      formatCurrency(
                        shipment.shippingCharge
                      ),
                    ],
                    [
                      "Estimated delivery",
                      formatDate(
                        shipment.estimatedDelivery
                      ),
                    ],
                    [
                      "Original delivery estimate",
                      formatDate(
                        shipment.originalEstimatedDelivery
                      ),
                    ],
                    [
                      "Actual delivery",
                      formatDate(
                        shipment.actualDelivery
                      ),
                    ],
                  ].map(([label, value]) => (
                    <div
                      className="review-detail"
                      key={label}
                    >
                      <span>{label}</span>

                      <strong>
                        {value || "—"}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="review-description">
                  <Package size={18} />

                  <div>
                    <strong>
                      Parcel description
                    </strong>

                    <p>
                      {shipment.parcel?.description ||
                        "No description provided."}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            <div className="operations-detail-column">
              <StatusUpdateForm
                key={
                  `${shipment._id}-${shipment.status}-${refreshKey}`
                }
                shipment={shipment}
                allowedStatuses={
                  result.allowedStatuses
                }
                onUpdated={handleUpdated}
                onBusyChange={setBusy}
                disabled={busy}
              />

              <DeliveryInstructionsForm
                key={
                  `${shipment._id}-${refreshKey}`
                }
                shipment={shipment}
                onUpdated={handleUpdated}
                onBusyChange={setBusy}
                disabled={busy}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}