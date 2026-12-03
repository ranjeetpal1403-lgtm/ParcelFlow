import {
  Activity,
  CircleCheck,
  TriangleAlert,
  CircleX,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import InsightCard from "./InsightCard";

import {
  STATUS_COLORS,
} from "../../data/insights";

import {
  formatPercentage,
  formatChartDate,
} from "../../utils/insightsUtils";

export default function StatusInsights({
  statuses = [],
  activity = [],
  summary,
}) {
  const chartData = statuses.filter(
    (item) => item.count > 0
  );

  return (
    <InsightCard
      title="Delivery status trends"
      description="Current shipment distribution and recorded delivery event activity."
      icon={Activity}
      theme="green"
      className="insight-full-width"
    >
      <div className="status-summary-grid">
        <div className="status-summary-item">
          <CircleCheck
            size={21}
            className="insight-success-text"
          />

          <div>
            <span>Delivered</span>

            <strong>
              {summary.deliveredShipments}
            </strong>
          </div>
        </div>

        <div className="status-summary-item">
          <TriangleAlert
            size={21}
            className="insight-warning-text"
          />

          <div>
            <span>Currently delayed</span>

            <strong>
              {summary.delayedShipments}
            </strong>
          </div>
        </div>

        <div className="status-summary-item">
          <CircleX
            size={21}
            className="insight-danger-text"
          />

          <div>
            <span>Cancelled</span>

            <strong>
              {summary.cancelledShipments}
            </strong>
          </div>
        </div>
      </div>

      <div className="status-insights-grid">
        <div>
          <h3>
            Current shipment distribution
          </h3>

          {chartData.length > 0 ? (
            <>
              <div className="insight-donut">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="count"
                      nameKey="status"
                      innerRadius="55%"
                      outerRadius="82%"
                      paddingAngle={2}
                      stroke="none"
                    >
                      {chartData.map(
                        (item) => (
                          <Cell
                            key={item.status}
                            fill={
                              STATUS_COLORS[
                                item.status
                              ] || "#94a3b8"
                            }
                          />
                        )
                      )}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="insight-donut-center">
                  <strong>
                    {summary.totalShipments}
                  </strong>

                  <span>Shipments</span>
                </div>
              </div>

              <div className="status-insight-legend">
                {statuses.map((item) => (
                  <div
                    className="status-legend-item"
                    key={item.status}
                  >
                    <span
                      className="insight-color-dot"
                      style={{
                        backgroundColor:
                          STATUS_COLORS[
                            item.status
                          ] || "#94a3b8",
                      }}
                    />

                    <span>{item.status}</span>

                    <strong>
                      {item.count}
                    </strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="insight-empty">
              No shipment statuses available.
            </div>
          )}
        </div>

        <div>
          <h3>
            Historical delivery events
          </h3>

          {activity.length > 0 ? (
            <div className="insight-chart status-trend-chart">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <LineChart
                  data={activity}
                  margin={{
                    top: 10,
                    right: 15,
                    bottom: 5,
                    left: -12,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={
                      formatChartDate
                    }
                    tick={{
                      fontSize: 10,
                    }}
                    minTickGap={25}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fontSize: 10,
                    }}
                  />

                  <Tooltip />

                  <Legend
                    wrapperStyle={{
                      fontSize: 11,
                    }}
                  />

                  <Line
                    type="linear"
                    dataKey="delivered"
                    name="Delivered events"
                    stroke="#10b981"
                    strokeWidth={2.3}
                    dot={{ r: 3 }}
                  />

                  <Line
                    type="linear"
                    dataKey="delayed"
                    name="Delay events"
                    stroke="#f59e0b"
                    strokeWidth={2.3}
                    dot={{ r: 3 }}
                  />

                  <Line
                    type="linear"
                    dataKey="cancelled"
                    name="Cancellation events"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="insight-empty">
              No historical tracking events
              available for this period.
            </div>
          )}

          <div className="status-performance-list">
            <div>
              <span>Current active delay rate</span>

              <strong>
                {formatPercentage(
                  summary.activeDelayRate
                )}
              </strong>
            </div>

            <div>
              <span>Historical delay rate</span>

              <strong>
                {formatPercentage(
                  summary.historicalDelayRate
                )}
              </strong>
            </div>

            <div>
              <span>Overdue active shipments</span>

              <strong>
                {summary.overdueShipments}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <p className="insights-small-note">
        Historical event counts may include
        multiple delay events for a single
        shipment. Delay-rate metrics count
        each affected shipment only once.
      </p>
    </InsightCard>
  );
}