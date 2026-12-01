import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { ChartPie } from "lucide-react";

const COLORS = {
  Booked: "#94a3b8",
  "Picked Up": "#6366f1",
  Sorting: "#8b5cf6",
  "In Transit": "#2563eb",
  "Out for Delivery": "#06b6d4",
  Delivered: "#10b981",
  Delayed: "#f59e0b",
  Cancelled: "#ef4444",
};

export default function StatusChart({
  data = [],
}) {
  const total = data.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const chartData = data.filter(
    (item) => item.count > 0
  );

  return (
    <section className="surface-card chart-card">
      <div className="section-heading">
        <div>
          <h2>Delivery status</h2>

          <p>Current shipment distribution</p>
        </div>

        <div className="section-icon theme-purple">
          <ChartPie size={20} />
        </div>
      </div>

      {total === 0 ? (
        <div className="chart-empty">
          No shipment data available.
        </div>
      ) : (
        <>
          <div className="donut-container">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke="none"
                >
                  {chartData.map((item) => (
                    <Cell
                      key={item.status}
                      fill={
                        COLORS[item.status] ||
                        "#94a3b8"
                      }
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="donut-center">
              <strong>{total}</strong>
              <span>Shipments</span>
            </div>
          </div>

          <div className="chart-legend">
            {chartData.map((item) => (
              <div
                key={item.status}
                className="legend-item"
              >
                <span
                  className="legend-dot"
                  style={{
                    background:
                      COLORS[item.status] ||
                      "#94a3b8",
                  }}
                />

                <span className="legend-label">
                  {item.status}
                </span>

                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}