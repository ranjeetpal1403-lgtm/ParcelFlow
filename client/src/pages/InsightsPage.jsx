import { useState } from "react";

import {
  BrainCircuit,
  CircleAlert,
  Plus,
} from "lucide-react";

import { Link } from "react-router-dom";

import toast from "react-hot-toast";

import PageHeader from "../components/common/PageHeader";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";
import EmptyState from "../components/common/EmptyState";

import InsightsHero from "../components/insights/InsightsHero";
import InsightsFilters from "../components/insights/InsightsFilters";
import InsightsMetrics from "../components/insights/InsightsMetrics";
import RouteInsights from "../components/insights/RouteInsights";
import ServiceInsights from "../components/insights/ServiceInsights";
import VolumeInsights from "../components/insights/VolumeInsights";
import StatusInsights from "../components/insights/StatusInsights";
import DeliveryTimeInsights from "../components/insights/DeliveryTimeInsights";
import RecommendationPanel from "../components/insights/RecommendationPanel";
import MethodologyPanel from "../components/insights/MethodologyPanel";

import useShippingInsights from "../hooks/useShippingInsights";

import {
  INSIGHT_RANGES,
  INSIGHTS_STORAGE_KEY,
} from "../data/insights";

import {
  readStorage,
  writeStorage,
} from "../utils/storage";

import {
  exportInsightsCSV,
} from "../utils/insightsUtils";

import "../styles/insights.css";

export default function InsightsPage() {
  const [range, setRange] =
    useState(() => {
      const saved = String(
        readStorage(
          INSIGHTS_STORAGE_KEY,
          "all"
        )
      );

      return INSIGHT_RANGES.some(
        (item) => item.value === saved
      )
        ? saved
        : "all";
    });

  const {
    data,
    loading,
    refreshing,
    error,
    refresh,
  } = useShippingInsights(range);

  function handleRangeChange(value) {
    setRange(value);

    writeStorage(
      INSIGHTS_STORAGE_KEY,
      value
    );
  }

  function handleExport() {
    if (!data) {
      return;
    }

    try {
      exportInsightsCSV(data);

      toast.success(
        "Analytics CSV export prepared."
      );
    } catch {
      toast.error(
        "Unable to export analytics."
      );
    }
  }

  return (
    <div className="insights-page page-stack">
      <PageHeader
        eyebrow="LOGISTICS INTELLIGENCE"
        title="AI Shipping Insights"
        description="Analyse shipment behaviour, delivery performance and operational patterns."
      />

      <InsightsHero />

      <InsightsFilters
        range={range}
        onRangeChange={handleRangeChange}
        onRefresh={refresh}
        onExport={handleExport}
        data={data}
        busy={loading || refreshing}
      />

      {loading && (
        <section className="surface-card">
          <LoadingState
            message="Analysing shipment history..."
          />
        </section>
      )}

      {error && !data && (
        <section className="surface-card">
          <ErrorState
            message={error}
            onRetry={refresh}
          />
        </section>
      )}

      {error && data && (
        <div
          className="tracking-refresh-warning"
          role="alert"
        >
          <CircleAlert size={20} />

          <span>
            {error}
            {" "}
            Showing the previous successful
            analytics result.
          </span>
        </div>
      )}

      {data && (
        <>
          <InsightsMetrics
            summary={data.summary}
          />

          {data.summary.totalShipments === 0 ? (
            <>
              <section className="surface-card">
                <EmptyState
                  icon={BrainCircuit}
                  title="Not enough shipment data"
                  description="There are no shipments in the selected booking period. Change the date range or create a demonstration booking."
                />

                <div className="insights-empty-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() =>
                      handleRangeChange("all")
                    }
                  >
                    View all time
                  </button>

                  <Link
                    className="btn btn-primary"
                    to="/booking"
                  >
                    <Plus size={17} />
                    New shipment
                  </Link>
                </div>
              </section>

              <RecommendationPanel
                recommendations={
                  data.recommendations
                }
              />
            </>
          ) : (
            <>
              <RecommendationPanel
                recommendations={
                  data.recommendations
                }
              />

              <div className="insights-section-heading">
                <div>
                  <p className="eyebrow">
                    SHIPPING BEHAVIOUR
                  </p>

                  <h2>Analytics breakdown</h2>

                  <p>
                    Explore the five core
                    shipment intelligence
                    categories.
                  </p>
                </div>
              </div>

              <div className="insight-content-grid">
                <RouteInsights
                  routes={data.routes}
                />

                <ServiceInsights
                  services={data.services}
                />

                <VolumeInsights
                  volume={data.volume}
                  totalShipments={
                    data.summary.totalShipments
                  }
                />

                <StatusInsights
                  statuses={data.statuses}
                  activity={
                    data.statusActivity
                  }
                  summary={data.summary}
                />

                <DeliveryTimeInsights
                  services={data.services}
                  deliveryTimes={
                    data.deliveryTimes
                  }
                  summary={data.summary}
                />
              </div>
            </>
          )}

          <MethodologyPanel
            methodology={data.methodology}
          />
        </>
      )}
    </div>
  );
}