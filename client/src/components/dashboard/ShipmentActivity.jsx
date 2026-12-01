import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { Activity } from "lucide-react";

export default function ShipmentActivity({
  data = [],
}) {
  const total = data.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <section className="surface-card chart-card">
      <div className="section-heading">
        <div>
          <h2>Shipment activity</h2>

          <p>
            Bookings during the last 7 days
          </p>
        </div>

        <div className="section-icon theme-blue">
          <Activity size={20} />
        </div>
      </div>

      <div className="chart-summary">
        <strong>{total}</strong>

        <span>Shipments this period</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <AreaChart
            data={data}
            margin={{
              top: 12,
              right: 10,
              left: -20,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id="shipmentGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#2563eb"
                  stopOpacity={0.25}
                />

                <stop
                  offset="100%"
                  stopColor="#2563eb"
                  stopOpacity={0.01}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#e2e8f0"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#64748b",
                fontSize: 12,
              }}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#64748b",
                fontSize: 12,
              }}
            />

            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                boxShadow:
                  "0 8px 24px #0f172a0a",
              }}
              labelFormatter={(_, items) =>
                items?.[0]?.payload?.date || ""
              }
            />

            <Area
              type="monotone"
              dataKey="count"
              name="Shipments"
              stroke="#2563eb"
              strokeWidth={3}
              fill="url(#shipmentGradient)"
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}