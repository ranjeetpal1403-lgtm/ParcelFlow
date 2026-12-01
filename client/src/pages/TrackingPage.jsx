import {
  useEffect,
  useState,
} from "react";

import { useSearchParams } from "react-router-dom";

import {
  Search,
  Truck,
  MapPin,
  CalendarDays,
  Package,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import StatusBadge from "../components/common/StatusBadge";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";
import EmptyState from "../components/common/EmptyState";

import {
  shipmentService,
} from "../services/shipmentService";

import { getApiError } from "../services/api";

import {
  saveRecentTracking,
} from "../utils/storage";

import {
  formatDate,
  formatDateTime,
} from "../utils/formatters";

function TrackingSearch({ initialNumber, onSearch }) {
  const [input, setInput] =
    useState(initialNumber);

  function handleSubmit(event) {
    event.preventDefault();

    const value = input
      .trim()
      .toUpperCase();

    if (value.length >= 4) {
      onSearch(value);
    }
  }

  return (
    <form
      className="tracking-form standalone-tracking-form"
      onSubmit={handleSubmit}
    >
      <div className="tracking-input">
        <Search size={20} />

        <input
          value={input}
          onChange={(event) =>
            setInput(event.target.value)
          }
          placeholder="Enter your tracking number"
          aria-label="Enter tracking number"
          required
          minLength={4}
          maxLength={60}
        />
      </div>

      <button className="btn btn-primary">
        Track shipment
      </button>
    </form>
  );
}

export default function TrackingPage() {
  const [params, setParams] = useSearchParams();

  const number = (
    params.get("number") || ""
  ).trim().toUpperCase();

  const [result, setResult] = useState(null);

  const [retryKey, setRetryKey] =
    useState(0);

  useEffect(() => {
    if (!number) {
      return;
    }

    const controller = new AbortController();

    shipmentService
      .track(number, controller.signal)
      .then((shipment) => {
        if (!controller.signal.aborted) {
          saveRecentTracking(number);

          setResult({
            number,
            retryKey,
            shipment,
            error: "",
          });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({
            number,
            retryKey,
            shipment: null,
            error: getApiError(error),
          });
        }
      });

    return () => {
      controller.abort();
    };
  }, [number, retryKey]);

  const currentResult =
    result?.number === number &&
    result?.retryKey === retryKey
      ? result
      : null;

  const loading =
    Boolean(number) && !currentResult;

  const shipment =
    currentResult?.shipment;

  function handleSearch(value) {
    if (value === number) {
      setRetryKey((key) => key + 1);
    } else {
      setParams({ number: value });
    }
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="SHIPMENT VISIBILITY"
        title="Parcel Tracking"
        description="Follow your parcel from pickup to final delivery."
      />

      <section className="surface-card tracking-widget">
        <h2>Find your shipment</h2>

        <TrackingSearch
          key={number}
          initialNumber={number}
          onSearch={handleSearch}
        />

        <div className="tracking-example">
          Demo tracking number:

          <button
            className="text-link"
            onClick={() =>
              handleSearch("PF-DEMO-1001")
            }
          >
            PF-DEMO-1001
          </button>
        </div>
      </section>

      {!number && (
        <section className="surface-card">
          <EmptyState
            icon={Package}
            title="Track any parcel"
            description="Enter a valid ParcelFlow tracking number to see shipment information."
          />
        </section>
      )}

      {loading && (
        <section className="surface-card">
          <LoadingState message="Locating your shipment..." />
        </section>
      )}

      {currentResult?.error && (
        <section className="surface-card">
          <ErrorState
            message={currentResult.error}
            onRetry={() =>
              setRetryKey((key) => key + 1)
            }
          />
        </section>
      )}

      {shipment && (
        <section className="surface-card tracking-result">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                TRACKING NUMBER
              </p>

              <h2>{shipment.trackingNumber}</h2>
            </div>

            <StatusBadge
              status={shipment.status}
            />
          </div>

          <div className="tracking-route">
            <div>
              <MapPin size={20} />

              <span>Origin</span>

              <strong>
                {shipment.sender?.city}
              </strong>
            </div>

            <div className="tracking-route-line">
              <Truck size={28} />
            </div>

            <div>
              <MapPin size={20} />

              <span>Destination</span>

              <strong>
                {shipment.receiver?.city}
              </strong>
            </div>
          </div>

          <div className="tracking-eta">
            <CalendarDays size={23} />

            <div>
              <span>
                {shipment.status === "Delivered"
                  ? "Delivered on"
                  : "Estimated delivery"}
              </span>

              <strong>
                {formatDate(
                  shipment.status === "Delivered"
                    ? shipment.actualDelivery
                    : shipment.estimatedDelivery
                )}
              </strong>
            </div>
          </div>

          {shipment.exceptionReason && (
            <div className="development-note">
              Delivery exception:
              {" "}
              {shipment.exceptionReason}
            </div>
          )}

          <h3>Latest tracking events</h3>

          <div className="basic-timeline">
            {[
              ...(shipment.trackingHistory || []),
            ].reverse().map((event, index) => (
              <div
                className="timeline-event"
                key={event._id || index}
              >
                <div className="timeline-dot" />

                <div className="timeline-content">
                  <strong>{event.status}</strong>

                  <p>{event.description}</p>

                  <span>
                    {event.location}
                    {" • "}
                    {formatDateTime(event.timestamp)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}