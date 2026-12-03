import {
  Package,
  Truck,
  CircleCheck,
  TriangleAlert,
} from "lucide-react";

import StatCard from "../dashboard/StatCard";

import {
  formatNumber,
} from "../../utils/formatters";

export default function OperationsStats({
  stats,
}) {
  return (
    <div className="stats-grid">
      <StatCard
        label="Total shipments"
        value={formatNumber(stats.total)}
        icon={Package}
        theme="blue"
        description="All shipment records"
      />

      <StatCard
        label="Active shipments"
        value={formatNumber(stats.active)}
        icon={Truck}
        theme="purple"
        description="Awaiting completion"
      />

      <StatCard
        label="Delivered"
        value={formatNumber(stats.delivered)}
        icon={CircleCheck}
        theme="green"
        description="Successfully completed"
      />

      <StatCard
        label="Delivery exceptions"
        value={formatNumber(stats.exceptions)}
        icon={TriangleAlert}
        theme="amber"
        description="Delayed or overdue shipments"
      />
    </div>
  );
}