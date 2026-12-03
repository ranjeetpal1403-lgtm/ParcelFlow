import {
  Package,
  CircleCheck,
  Clock3,
  TriangleAlert,
  TrendingUp,
  Truck,
} from "lucide-react";

import {
  formatInsightNumber,
  formatPercentage,
  formatDays,
} from "../../utils/insightsUtils";

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  theme,
}) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">
          {label}
        </span>

        <div
          className={`stat-icon theme-${theme}`}
        >
          <Icon size={21} />
        </div>
      </div>

      <div className="stat-value insights-stat-value">
        {value}
      </div>

      <p className="stat-description">
        {description}
      </p>
    </article>
  );
}

export default function InsightsMetrics({
  summary,
}) {
  return (
    <div className="insights-metrics-grid">
      <MetricCard
        label="Shipments analysed"
        value={formatInsightNumber(
          summary.totalShipments
        )}
        description="Bookings in selected period"
        icon={Package}
        theme="blue"
      />

      <MetricCard
        label="On-time delivery"
        value={formatPercentage(
          summary.onTimeDeliveryRate
        )}
        description={
          `${summary.comparableDeliveries} comparable completed deliveries`
        }
        icon={CircleCheck}
        theme="green"
      />

      <MetricCard
        label="Average delivery time"
        value={formatDays(
          summary.averageActualDeliveryDays
        )}
        description={
          `${summary.actualDurationSampleSize} completed duration records`
        }
        icon={Clock3}
        theme="purple"
      />

      <MetricCard
        label="Historical delay rate"
        value={formatPercentage(
          summary.historicalDelayRate
        )}
        description="Includes recovered shipments"
        icon={TriangleAlert}
        theme="amber"
      />

      <MetricCard
        label="Delivery completion rate"
        value={formatPercentage(
          summary.deliveryRate
        )}
        description={
          `${summary.deliveredShipments} delivered shipments`
        }
        icon={TrendingUp}
        theme="green"
      />

      <MetricCard
        label="Active shipments"
        value={formatInsightNumber(
          summary.activeShipments
        )}
        description={
          `${summary.overdueShipments} currently overdue`
        }
        icon={Truck}
        theme="blue"
      />
    </div>
  );
}