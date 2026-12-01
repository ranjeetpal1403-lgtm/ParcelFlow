const statusStyles = {
  Booked: "status-booked",
  "Picked Up": "status-picked",
  Sorting: "status-sorting",
  "In Transit": "status-transit",
  "Out for Delivery": "status-out",
  Delivered: "status-delivered",
  Delayed: "status-delayed",
  Cancelled: "status-cancelled",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`status-badge ${
        statusStyles[status] || "status-cancelled"
      }`}
    >
      <span className="status-dot" />
      {status || "Unknown"}
    </span>
  );
}