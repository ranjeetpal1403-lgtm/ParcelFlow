export function formatInsightNumber(value) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "N/A";
  }

  return new Intl.NumberFormat(
    "en-IN",
    {
      maximumFractionDigits: 2,
    }
  ).format(Number(value));
}

export function formatPercentage(value) {
  if (
    value === null ||
    value === undefined
  ) {
    return "N/A";
  }

  return `${formatInsightNumber(value)}%`;
}

export function formatDays(value) {
  if (
    value === null ||
    value === undefined
  ) {
    return "N/A";
  }

  return `${formatInsightNumber(value)} days`;
}

export function formatInsightCurrency(value) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "N/A";
  }

  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }
  ).format(Number(value));
}

export function formatChartDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(
    `${value}T00:00:00Z`
  );

  if (!Number.isFinite(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }
  ).format(date);
}

export function formatGeneratedAt(value) {
  const date = new Date(value);

  if (
    !value ||
    !Number.isFinite(date.getTime())
  ) {
    return "Not available";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }
  ).format(date);
}

export function getPeriodLabel(period) {
  if (!period?.start) {
    return "All available booking history";
  }

  const format = (value) =>
    new Intl.DateTimeFormat(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }
    ).format(new Date(value));

  return (
    `${format(period.start)} – ` +
    `${format(period.end)}`
  );
}

function escapeCSV(value) {
  if (
    value === null ||
    value === undefined
  ) {
    return '""';
  }

  if (typeof value === "number") {
    return Number.isFinite(value)
      ? String(value)
      : '""';
  }

  let text = String(value);

  // Prevent spreadsheet formula injection.
  if (
    /^[\s\uFEFF]*[=+\-@]/.test(text) ||
    /^[\t\r\n]/.test(text)
  ) {
    text = `'${text}`;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

export function exportInsightsCSV(data) {
  const rows = [
    ["Section", "Metric", "Value", "Details"],

    [
      "Report",
      "Generated at",
      data.generatedAt,
      getPeriodLabel(data.period),
    ],

    ...Object.entries(data.summary).map(
      ([key, value]) => [
        "Summary",
        key,
        value,
        "",
      ]
    ),

    ...data.routes.map((item) => [
      "Routes",
      item.route,
      item.count,
      `${item.historicalDelayRate}% historical delay rate`,
    ]),

    ...data.services.map((item) => [
      "Delivery services",
      item.service,
      item.count,
      `${item.share}% share`,
    ]),

    ...data.statuses.map((item) => [
      "Shipment statuses",
      item.status,
      item.count,
      `${item.share}% share`,
    ]),

    ...data.volume.dailyVolume.map(
      (item) => [
        "Daily volume",
        item.date,
        item.count,
        "",
      ]
    ),

    ...data.recommendations.map(
      (item) => [
        "Recommendations",
        item.title,
        item.severity,
        item.recommendation,
      ]
    ),
  ];

  const csv = rows
    .map(
      (row) =>
        row.map(escapeCSV).join(",")
    )
    .join("\r\n");

  const blob = new Blob(
    ["\uFEFF", csv],
    {
      type: "text/csv;charset=utf-8;",
    }
  );

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;

  link.download =
    `parcelflow-insights-${data.range}-` +
    `${new Date().toISOString().slice(0, 10)}.csv`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(
    () => URL.revokeObjectURL(url),
    1000
  );
}