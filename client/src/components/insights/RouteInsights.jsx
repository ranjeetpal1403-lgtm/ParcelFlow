import { useState } from "react";

import { Route } from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import InsightCard from "./InsightCard";

import {
  formatPercentage,
  formatDays,
} from "../../utils/insightsUtils";

export default function RouteInsights({
  routes = [],
}) {
  const [showAll, setShowAll] =
    useState(false);

  const topRoutes =
    routes.slice(0, 6);

  const visibleRoutes = showAll
    ? routes
    : routes.slice(0, 5);

  return (
    <InsightCard
      title="Frequently used routes"
      description="Popular origin-destination combinations and observed delivery exceptions."
      icon={Route}
    >
      {routes.length === 0 ? (
        <div className="insight-empty">
          No route records available.
        </div>
      ) : (
        <>
          <div className="insight-highlight">
            <span>Most-used route</span>

            <strong>
              {routes[0].route}
            </strong>

            <small>
              {routes[0].count} bookings
              {" · "}
              {formatPercentage(
                routes[0].share
              )}
              {" "}of selected shipments

              {routes.filter(
                (item) =>
                  item.count === routes[0].count
              ).length > 1
                ? " · Tied"
                : ""}
            </small>
          </div>

          <div className="insight-chart route-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={topRoutes}
                layout="vertical"
                margin={{
                  top: 8,
                  right: 18,
                  bottom: 5,
                  left: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  type="category"
                  dataKey="route"
                  width={115}
                  tick={{ fontSize: 10 }}
                />

                <Tooltip
                  formatter={(value) => [
                    value,
                    "Shipments",
                  ]}
                />

                <Bar
                  dataKey="count"
                  fill="#2563eb"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="table-scroll">
            <table className="data-table insights-table">
              <thead>
                <tr>
                  <th>Route</th>
                  <th>Bookings</th>
                  <th>Delay rate</th>
                  <th>Average delivery</th>
                </tr>
              </thead>

              <tbody>
                {visibleRoutes.map(
                  (item) => (
                    <tr key={item.route}>
                      <td>
                        <strong>
                          {item.route}
                        </strong>
                      </td>

                      <td>{item.count}</td>

                      <td>
                        <span
                          className={
                            item.count >= 3 &&
                            item.historicalDelays >= 2 &&
                            item.historicalDelayRate >= 30
                              ? "insight-warning-text"
                              : ""
                          }
                        >
                          {formatPercentage(
                            item.historicalDelayRate
                          )}
                        </span>
                      </td>

                      <td>
                        {formatDays(
                          item.averageDeliveryDays
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>

          {routes.length > 5 && (
            <button
              type="button"
              className="text-link"
              onClick={() =>
                setShowAll(
                  (value) => !value
                )
              }
            >
              {showAll
                ? "Show fewer routes"
                : `View all ${routes.length} routes`}
            </button>
          )}

          <p className="insights-small-note">
            Historical delay rates describe
            observed events, not guaranteed
            future delivery outcomes.
          </p>
        </>
      )}
    </InsightCard>
  );
}