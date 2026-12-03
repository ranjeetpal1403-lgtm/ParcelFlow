import {
  ChartNoAxesCombined,
  CalendarDays,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import InsightCard from "./InsightCard";

import {
  formatChartDate,
} from "../../utils/insightsUtils";

export default function VolumeInsights({
  volume,
  totalShipments,
}) {
  const daily =
    volume?.dailyVolume || [];

  const weekdays =
    volume?.weekdayVolume || [];

  if (!totalShipments) {
    return (
      <InsightCard
        title="Shipment volume patterns"
        description="Booking activity over time."
        icon={ChartNoAxesCombined}
      >
        <div className="insight-empty">
          No shipment volume available.
        </div>
      </InsightCard>
    );
  }

  return (
    <InsightCard
      title="Shipment volume patterns"
      description="Analyse daily bookings and booking concentration by weekday."
      icon={ChartNoAxesCombined}
      className="insight-full-width"
    >
      <div className="volume-summary-grid">
        <div className="volume-summary-item">
          <CalendarDays size={21} />

          <div>
            <span>Peak booking date</span>

            <strong>
              {volume.peakDate
                ? formatChartDate(
                    volume.peakDate.date
                  )
                : "N/A"}
            </strong>

            <small>
              {volume.peakDate?.count || 0}
              {" "}shipments
            </small>
          </div>
        </div>

        <div className="volume-summary-item">
          <ChartNoAxesCombined size={21} />

          <div>
            <span>Leading weekday</span>

            <strong>
              {volume.peakWeekday?.day ||
                "N/A"}
            </strong>

            <small>
              {volume.peakWeekday?.count || 0}
              {" "}bookings

              {volume.peakWeekday &&
              weekdays.filter(
                (item) =>
                  item.count ===
                  volume.peakWeekday.count
              ).length > 1
                ? " · Tied"
                : ""}
            </small>
          </div>
        </div>
      </div>

      <div className="volume-chart-grid">
        <div>
          <h3>Daily booking activity</h3>

          <div className="insight-chart volume-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <AreaChart
                data={daily}
                margin={{
                  top: 10,
                  right: 12,
                  bottom: 0,
                  left: -12,
                }}
              >
                <defs>
                  <linearGradient
                    id="volumeFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#2563eb"
                      stopOpacity={0.3}
                    />

                    <stop
                      offset="100%"
                      stopColor="#2563eb"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="date"
                  tickFormatter={formatChartDate}
                  tick={{ fontSize: 10 }}
                  minTickGap={25}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10 }}
                />

                <Tooltip
                  formatter={(value) => [
                    value,
                    "Bookings",
                  ]}
                />

                <Area
                  type="linear"
                  dataKey="count"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fill="url(#volumeFill)"
                  activeDot={{ r: 5 }}
                  dot={daily.length === 1}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h3>Bookings by weekday</h3>

          <div className="insight-chart volume-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={weekdays}
                margin={{
                  top: 10,
                  right: 10,
                  bottom: 0,
                  left: -12,
                }}
              >
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="day"
                  tickFormatter={(value) =>
                    value.slice(0, 3)
                  }
                  tick={{ fontSize: 10 }}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10 }}
                />

                <Tooltip />

                <Bar
                  dataKey="count"
                  name="Bookings"
                  fill="#7c3aed"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={35}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="insights-small-note">
        Booking dates use Indian Standard
        Time. Weekday counts are historical
        totals, not forecasts or averages
        per weekday occurrence. The all-time
        view shows dates with recorded
        bookings.
      </p>
    </InsightCard>
  );
}