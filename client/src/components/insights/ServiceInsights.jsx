import { Truck } from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import InsightCard from "./InsightCard";

import {
  SERVICE_COLORS,
} from "../../data/insights";

import {
  formatPercentage,
  formatInsightCurrency,
  formatDays,
} from "../../utils/insightsUtils";

export default function ServiceInsights({
  services = [],
}) {
  const chartData = services.filter(
    (item) => item.count > 0
  );

  const total = services.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const preferred = [...chartData]
    .sort(
      (a, b) => b.count - a.count
    )[0];

  const leadingServices = preferred
    ? chartData.filter(
        (item) =>
          item.count === preferred.count
      )
    : [];

  return (
    <InsightCard
      title="Preferred delivery options"
      description="Customer preferences across available shipping services."
      icon={Truck}
      theme="purple"
    >
      {total === 0 ? (
        <div className="insight-empty">
          No delivery service records available.
        </div>
      ) : (
        <>
          <div className="insight-highlight">
            <span>
              Most selected service
            </span>

            <strong>
              {leadingServices
                .map((item) => item.service)
                .join(" / ")}
            </strong>

            <small>
              {formatPercentage(
                preferred.share
              )}
              {" "}of bookings per leading service
            </small>
          </div>

          <div className="insight-donut">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="count"
                  nameKey="service"
                  innerRadius="58%"
                  outerRadius="82%"
                  paddingAngle={3}
                  stroke="none"
                >
                  {chartData.map(
                    (item) => (
                      <Cell
                        key={item.service}
                        fill={
                          SERVICE_COLORS[
                            item.service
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
              <strong>{total}</strong>
              <span>Shipments</span>
            </div>
          </div>

          <div className="insights-service-list">
            {services.map((item) => (
              <div
                key={item.service}
                className="insight-service-row"
              >
                <div className="insight-service-name">
                  <span
                    className="insight-color-dot"
                    style={{
                      backgroundColor:
                        SERVICE_COLORS[
                          item.service
                        ] || "#94a3b8",
                    }}
                  />

                  <strong>
                    {item.service}
                  </strong>

                  <span>
                    {item.count} bookings
                  </span>
                </div>

                <strong>
                  {formatPercentage(
                    item.share
                  )}
                </strong>
              </div>
            ))}
          </div>

          <div className="table-scroll">
            <table className="data-table insights-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Average charge</th>
                  <th>Average delivery</th>
                </tr>
              </thead>

              <tbody>
                {services.map((item) => (
                  <tr key={item.service}>
                    <td>{item.service}</td>

                    <td>
                      {formatInsightCurrency(
                        item.averageCharge
                      )}
                    </td>

                    <td>
                      {formatDays(
                        item.averageActualDays
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </InsightCard>
  );
}