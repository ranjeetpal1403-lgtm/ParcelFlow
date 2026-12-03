import { useState } from "react";

import {
  Clock3,
  CalendarCheck,
  TriangleAlert,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import InsightCard from "./InsightCard";

import {
  formatDays,
  formatPercentage,
  formatInsightNumber,
} from "../../utils/insightsUtils";

export default function DeliveryTimeInsights({
  services = [],
  deliveryTimes,
  summary,
}) {
  const [showAll, setShowAll] =
    useState(false);

  const records =
    deliveryTimes.completedShipments || [];

  const comparableRecords = records.filter(
    (item) =>
      item.estimatedDays !== null
  );

  const comparisonData = services.map(
    (service) => {
      const group = comparableRecords.filter(
        (item) =>
          item.service === service.service
      );

      const average = (key) =>
        group.length
          ? Number(
              (
                group.reduce(
                  (sum, item) =>
                    sum + item[key],
                  0
                ) / group.length
              ).toFixed(2)
            )
          : null;

      return {
        service: service.service,
        estimated: average("estimatedDays"),
        actual: average("actualDays"),
        samples: group.length,
      };
    }
  ).filter(
    (item) => item.samples > 0
  );

  const visibleRecords = showAll
    ? records
    : records.slice(0, 5);

  const onTime =
    deliveryTimes.onTimeCount;

  const late =
    deliveryTimes.lateCount;

  const unknown =
    deliveryTimes.unknownCount;

  const comparable = onTime + late;

  const onTimeWidth =
    comparable > 0
      ? onTime / comparable * 100
      : 0;

  const lateWidth =
    comparable > 0
      ? late / comparable * 100
      : 0;

  return (
    <InsightCard
      title="Estimated delivery time patterns"
      description="Compare original delivery expectations with completed shipment durations."
      icon={Clock3}
      theme="purple"
      className="insight-full-width"
    >
      <div className="delivery-time-summary">
        <div>
          <span>
            Average estimated duration
          </span>

          <strong>
            {formatDays(
              summary.averageEstimatedDeliveryDays
            )}
          </strong>

          <small>
            {summary.estimatedDurationSampleSize}
            {" "}valid booking estimates
          </small>
        </div>

        <div>
          <span>
            Average actual duration
          </span>

          <strong>
            {formatDays(
              summary.averageActualDeliveryDays
            )}
          </strong>

          <small>
            {summary.actualDurationSampleSize}
            {" "}completed durations
          </small>
        </div>

        <div>
          <span>
            Average estimate difference
          </span>

          <strong>
            {deliveryTimes.averageDifferenceDays === null
              ? "N/A"
              : `${
                  deliveryTimes.averageDifferenceDays > 0
                    ? "+"
                    : ""
                }${formatDays(
                  deliveryTimes.averageDifferenceDays
                )}`}
          </strong>

          <small>
            {deliveryTimes.comparableSampleSize}
            {" "}comparable deliveries
          </small>
        </div>
      </div>

      {comparisonData.length > 0 ? (
        <div className="insight-chart delivery-time-chart">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart
              data={comparisonData}
              margin={{
                top: 12,
                right: 12,
                bottom: 5,
                left: 0,
              }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="service"
                tick={{ fontSize: 11 }}
              />

              <YAxis
                tick={{ fontSize: 10 }}
                unit="d"
              />

              <Tooltip
                formatter={(value, name) => [
                  `${value} days`,
                  name,
                ]}
              />

              <Legend
                wrapperStyle={{
                  fontSize: 11,
                }}
              />

              <Bar
                dataKey="estimated"
                name="Original estimate"
                fill="#94a3b8"
                radius={[5, 5, 0, 0]}
                maxBarSize={45}
              />

              <Bar
                dataKey="actual"
                name="Actual duration"
                fill="#2563eb"
                radius={[5, 5, 0, 0]}
                maxBarSize={45}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="insight-empty">
          No completed shipments with valid
          original estimates are available
          for duration comparison.
        </div>
      )}

      <div className="on-time-performance">
        <div className="section-heading">
          <div>
            <h2>On-time delivery performance</h2>

            <p>
              Based on original delivery estimates.
            </p>
          </div>

          <strong className="on-time-rate">
            {formatPercentage(
              summary.onTimeDeliveryRate
            )}
          </strong>
        </div>

        <div className="on-time-counts">
          <div>
            <CalendarCheck
              size={19}
              className="insight-success-text"
            />

            <span>On time</span>
            <strong>{onTime}</strong>
          </div>

          <div>
            <TriangleAlert
              size={19}
              className="insight-warning-text"
            />

            <span>Late</span>
            <strong>{late}</strong>
          </div>
        </div>

        <div
          className="on-time-progress"
          role="img"
          aria-label={
            `${onTime} on-time and ${late} late deliveries`
          }
        >
          <span
            style={{
              width: `${onTimeWidth}%`,
              backgroundColor: "#10b981",
            }}
          />

          <span
            style={{
              width: `${lateWidth}%`,
              backgroundColor: "#f59e0b",
            }}
          />
        </div>

        <p className="insights-small-note">
          {unknown} completed duration record(s)
          lack a valid original estimate.
          {" "}
          {summary.deliveredShipments -
            summary.actualDurationSampleSize}
          {" "}delivered shipment(s) lack a valid
          actual delivery duration.
        </p>
      </div>

      <h3>Completed shipment analysis</h3>

      {records.length === 0 ? (
        <div className="insight-empty">
          No completed duration records.
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table insights-table">
            <thead>
              <tr>
                <th>Tracking number</th>
                <th>Route</th>
                <th>Estimated</th>
                <th>Actual</th>
                <th>Difference</th>
                <th>Performance</th>
              </tr>
            </thead>

            <tbody>
              {visibleRecords.map(
                (item) => (
                  <tr
                    key={item.trackingNumber}
                  >
                    <td className="insights-tracking-id">
                      {item.trackingNumber}
                    </td>

                    <td>{item.route}</td>

                    <td>
                      {formatDays(
                        item.estimatedDays
                      )}
                    </td>

                    <td>
                      {formatDays(
                        item.actualDays
                      )}
                    </td>

                    <td>
                      {item.differenceDays === null
                        ? "N/A"
                        : `${
                            item.differenceDays > 0
                              ? "+"
                              : ""
                          }${formatInsightNumber(
                            item.differenceDays
                          )}d`}
                    </td>

                    <td>
                      <span
                        className={
                          item.onTime === true
                            ? "insight-success-text"
                            : item.onTime === false
                              ? "insight-warning-text"
                              : ""
                        }
                      >
                        {item.onTime === true
                          ? "On time"
                          : item.onTime === false
                            ? "Late"
                            : "Unknown"}
                      </span>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}

      {records.length > 5 && (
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
            ? "Show fewer shipments"
            : `View all ${records.length} completed shipments`}
        </button>
      )}

      <p className="insights-small-note">
        The comparison chart uses the same
        completed shipments for estimated
        and actual durations. Summary
        averages may use different sample
        sizes, as explicitly shown above.
      </p>
    </InsightCard>
  );
}