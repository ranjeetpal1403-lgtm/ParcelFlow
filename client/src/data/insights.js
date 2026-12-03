export const INSIGHT_RANGES = [
  {
    value: "7",
    label: "Last 7 days",
  },
  {
    value: "30",
    label: "Last 30 days",
  },
  {
    value: "90",
    label: "Last 90 days",
  },
  {
    value: "365",
    label: "Last 365 days",
  },
  {
    value: "all",
    label: "All time",
  },
];

export const SERVICE_COLORS = {
  Standard: "#2563eb",
  Express: "#7c3aed",
  Priority: "#10b981",
};

export const STATUS_COLORS = {
  Booked: "#94a3b8",
  "Picked Up": "#6366f1",
  Sorting: "#8b5cf6",
  "In Transit": "#2563eb",
  "Out for Delivery": "#0ea5e9",
  Delivered: "#10b981",
  Delayed: "#f59e0b",
  Cancelled: "#ef4444",
};

export const CHART_COLORS = {
  blue: "#2563eb",
  purple: "#7c3aed",
  green: "#10b981",
  amber: "#f59e0b",
  red: "#ef4444",
  slate: "#94a3b8",
};

export const INSIGHTS_STORAGE_KEY =
  "insights-date-range";