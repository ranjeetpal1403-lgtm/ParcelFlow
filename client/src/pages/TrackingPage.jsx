import { useState } from "react";

import {
  useSearchParams,
  Link,
} from "react-router-dom";

import {
  RefreshCw,
  Radio,
  PackageSearch,
  ArrowLeft,
  Clock3,
  CircleAlert,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";
import EmptyState from "../components/common/EmptyState";

import TrackingSearch from "../components/tracking/TrackingSearch";
import TrackingOverview from "../components/tracking/TrackingOverview";
import DeliveryProgress from "../components/tracking/DeliveryProgress";
import TrackingTimeline from "../components/tracking/TrackingTimeline";
import DeliveryEstimate from "../components/tracking/DeliveryEstimate";
import ShipmentInformation from "../components/tracking/ShipmentInformation";
import TrackingException from "../components/tracking/TrackingException";
import TrackingWelcome from "../components/tracking/TrackingWelcome";

import useTracking from "../hooks/useTracking";

import {
  getRecentTracking,
  readStorage,
  writeStorage,
} from "../utils/storage";

import {
  normalizeTrackingNumber,
  isValidTrackingNumber,
} from "../utils/trackingUtils";

import {
  formatDateTime,
} from "../utils/formatters";

import "../styles/tracking.css";

export default function TrackingPage() {
  const [params, setParams] =
    useSearchParams();

  const number =
    normalizeTrackingNumber(
      params.get("number")
    );

  const [autoRefresh, setAutoRefresh] =
    useState(
      () =>
        readStorage(
          "tracking-auto-refresh",
          false
        ) === true
    );

  const [historyHidden, setHistoryHidden] =
    useState(false);

  const tracking =
    useTracking(
      number,
      autoRefresh
    );

  const {
    shipment,
    loading,
    refreshing,
    error,
    errorType,
    lastUpdated,
    terminal,
    refresh,
  } = tracking;

  const recentNumbers = historyHidden
    ? []
    : getRecentTracking();

  function handleSearch(value) {
    const normalized =
      normalizeTrackingNumber(value);

    if (
      !isValidTrackingNumber(normalized)
    ) {
      return;
    }

    setHistoryHidden(false);

    if (normalized === number) {
      refresh();
    } else {
      setParams({
        number: normalized,
      });
    }
  }

  function handleAutoRefresh(event) {
    const enabled =
      event.target.checked;

    setAutoRefresh(enabled);

    writeStorage(
      "tracking-auto-refresh",
      enabled
    );
  }

  function handleClearSearch() {
    setParams({});
  }

  return (
    <div className="advanced-tracking-page page-stack">
      <PageHeader
        eyebrow="SHIPMENT VISIBILITY"
        title="Parcel Tracking"
        description="Track every milestone, monitor delivery estimates and stay informed about your shipment."
        actions={
          <Link
            to="/"
            className="btn btn-secondary"
          >
            <ArrowLeft size={17} />
            Dashboard
          </Link>
        }
      />

      <TrackingSearch
        key={number}
        initialNumber={number}
        onSearch={handleSearch}
        busy={loading || refreshing}
        recentNumbers={recentNumbers}
        onClearHistory={() =>
          setHistoryHidden(true)
        }
      />

      {!number && (
        <TrackingWelcome
          onTrack={handleSearch}
        />
      )}

      {number && !tracking.valid && (
        <section className="surface-card">
          <EmptyState
            icon={CircleAlert}
            title="Invalid tracking number"
            description="Use a valid tracking number containing letters, numbers and hyphens."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearSearch}
              >
                Clear search
              </button>
            }
          />
        </section>
      )}

      {loading && (
        <section className="surface-card">
          <LoadingState message="Retrieving the latest shipment information..." />
        </section>
      )}

      {error &&
        !shipment &&
        errorType === "not-found" && (
          <section className="surface-card">
            <EmptyState
              icon={PackageSearch}
              title="Shipment not found"
              description={`No shipment was found for ${number}. Please check the tracking number and try again.`}
              action={
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleClearSearch}
                >
                  Try another number
                </button>
              }
            />
          </section>
        )}

      {error &&
        !shipment &&
        errorType !== "not-found" && (
          <section className="surface-card">
            <ErrorState
              message={error}
              onRetry={refresh}
            />
          </section>
        )}

      {shipment && (
        <>
          <div className="tracking-toolbar">
            <div className="tracking-toolbar-time">
              <Clock3 size={17} />

              <span>
                Last refreshed:
                {" "}
                {formatDateTime(lastUpdated)}
              </span>
            </div>

            <div className="tracking-toolbar-actions">
              {!terminal && (
                <label className="auto-refresh-control">
                  <Radio
                    size={17}
                    className={
                      autoRefresh
                        ? "auto-refresh-active"
                        : ""
                    }
                  />

                  <span>Auto refresh</span>

                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={
                      handleAutoRefresh
                    }
                  />
                </label>
              )}

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setHistoryHidden(false);
                  refresh();
                }}
                disabled={refreshing}
              >
                <RefreshCw
                  size={16}
                  className={
                    refreshing
                      ? "rotate-animation"
                      : ""
                  }
                />

                {refreshing
                  ? "Refreshing..."
                  : "Refresh"}
              </button>
            </div>
          </div>

          {error && (
            <div
              className="tracking-refresh-warning"
              role="alert"
            >
              <CircleAlert size={20} />

              <span>
                {error}
                {" "}
                Showing the last successfully
                retrieved shipment information.
              </span>
            </div>
          )}

          <TrackingOverview
            shipment={shipment}
          />

          <TrackingException
            shipment={shipment}
          />

          <DeliveryProgress
            shipment={shipment}
          />

          <div className="tracking-detail-layout">
            <div className="tracking-history-column">
              <TrackingTimeline
                key={shipment.trackingNumber}
                shipment={shipment}
              />
            </div>

            <aside className="tracking-details-column">
              <DeliveryEstimate
                shipment={shipment}
              />

              <ShipmentInformation
                shipment={shipment}
              />
            </aside>
          </div>

          <div className="tracking-bottom-note">
            <p>
              ParcelFlow uses simulated shipment
              checkpoints and sample logistics
              data for academic demonstration.
            </p>

            <Link
              to="/booking"
              className="text-link"
            >
              Book another shipment
            </Link>
          </div>
        </>
      )}
    </div>
  );
}