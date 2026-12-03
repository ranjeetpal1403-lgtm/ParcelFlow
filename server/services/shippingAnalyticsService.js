const DAY_MS = 24 * 60 * 60 * 1000;

const TIME_ZONE = "Asia/Kolkata";

const STATUSES = [
  "Booked",
  "Picked Up",
  "Sorting",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Delayed",
  "Cancelled",
];

const SERVICES = [
  "Standard",
  "Express",
  "Priority",
];

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function round(value, digits = 2) {
  const factor = 10 ** digits;

  return Math.round(value * factor) / factor;
}

function percentage(part, total) {
  return total > 0
    ? round((part / total) * 100, 1)
    : 0;
}

function average(values) {
  if (!values.length) {
    return null;
  }

  return round(
    values.reduce((sum, value) => sum + value, 0) /
      values.length
  );
}

function validDate(value) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isFinite(date.getTime())
    ? date
    : null;
}

function durationDays(start, end) {
  const first = validDate(start);
  const last = validDate(end);

  if (!first || !last || last < first) {
    return null;
  }

  return (
    (last.getTime() - first.getTime()) /
    DAY_MS
  );
}

function dayKey(value) {
  const date = validDate(value);

  if (!date) {
    return null;
  }

  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  ).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [
      part.type,
      part.value,
    ])
  );

  return (
    `${values.year}-${values.month}-${values.day}`
  );
}

function weekdayName(value) {
  const date = validDate(value);

  if (!date) {
    return null;
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: TIME_ZONE,
      weekday: "long",
    }
  ).format(date);
}

function getRoute(shipment) {
  const origin = String(
    shipment.sender?.city || "Unknown"
  ).trim();

  const destination = String(
    shipment.receiver?.city || "Unknown"
  ).trim();

  return `${origin} → ${destination}`;
}

function isActive(shipment) {
  return ![
    "Delivered",
    "Cancelled",
  ].includes(shipment.status);
}

function isOverdue(shipment, now) {
  const estimate = validDate(
    shipment.estimatedDelivery
  );

  return Boolean(
    isActive(shipment) &&
    estimate &&
    estimate.getTime() < now.getTime()
  );
}

function experiencedDelay(shipment) {
  const history = Array.isArray(
    shipment.trackingHistory
  )
    ? shipment.trackingHistory
    : [];

  return (
    shipment.status === "Delayed" ||
    history.some(
      (event) => event.status === "Delayed"
    )
  );
}

function isComparableDelivery(shipment) {
  const actual = validDate(
    shipment.actualDelivery
  );

  const original = validDate(
    shipment.originalEstimatedDelivery
  );

  const booked = validDate(
    shipment.createdAt
  );

  return Boolean(
    shipment.status === "Delivered" &&
    actual &&
    original &&
    booked &&
    actual >= booked &&
    original >= booked
  );
}

function isOnTime(shipment) {
  return (
    isComparableDelivery(shipment) &&
    new Date(shipment.actualDelivery) <=
      new Date(
        shipment.originalEstimatedDelivery
      )
  );
}

function buildSummary(shipments, now) {
  const total = shipments.length;

  const delivered = shipments.filter(
    (item) => item.status === "Delivered"
  );

  const active = shipments.filter(isActive);

  const delayed = shipments.filter(
    (item) => item.status === "Delayed"
  );

  const historicalDelays = shipments.filter(
    experiencedDelay
  );

  const overdue = shipments.filter(
    (item) => isOverdue(item, now)
  );

  const cancelled = shipments.filter(
    (item) => item.status === "Cancelled"
  );

  const comparable = delivered.filter(
    isComparableDelivery
  );

  const onTime = comparable.filter(
    isOnTime
  );

  const actualDurations = delivered
    .map((item) =>
      durationDays(
        item.createdAt,
        item.actualDelivery
      )
    )
    .filter((value) => value !== null);

  const estimatedDurations = shipments
    .filter(
      (item) => item.status !== "Cancelled"
    )
    .map((item) =>
      durationDays(
        item.createdAt,
        item.originalEstimatedDelivery ||
          item.estimatedDelivery
      )
    )
    .filter((value) => value !== null);

  return {
    totalShipments: total,

    activeShipments: active.length,

    deliveredShipments: delivered.length,

    cancelledShipments: cancelled.length,

    delayedShipments: delayed.length,

    historicalDelayShipments:
      historicalDelays.length,

    overdueShipments: overdue.length,

    deliveryRate: percentage(
      delivered.length,
      total
    ),

    activeDelayRate: percentage(
      delayed.length,
      total
    ),

    historicalDelayRate: percentage(
      historicalDelays.length,
      total
    ),

    comparableDeliveries:
      comparable.length,

    onTimeDeliveries: onTime.length,

    lateDeliveries:
      comparable.length - onTime.length,

    onTimeDeliveryRate:
      comparable.length > 0
        ? percentage(
            onTime.length,
            comparable.length
          )
        : null,

    averageActualDeliveryDays:
      average(actualDurations),

    averageEstimatedDeliveryDays:
      average(estimatedDurations),

    actualDurationSampleSize:
      actualDurations.length,

    estimatedDurationSampleSize:
      estimatedDurations.length,
  };
}

function buildRouteInsights(shipments, now) {
  const groups = new Map();

  for (const shipment of shipments) {
    const route = getRoute(shipment);

    const key = route.toLowerCase();

    if (!groups.has(key)) {
      groups.set(key, {
        route,
        shipments: [],
      });
    }

    groups.get(key).shipments.push(
      shipment
    );
  }

  return [...groups.values()]
    .map((group) => {
      const records = group.shipments;

      const summary = buildSummary(
        records,
        now
      );

      return {
        route: group.route,

        count: records.length,

        share: percentage(
          records.length,
          shipments.length
        ),

        delivered:
          summary.deliveredShipments,

        delayed:
          summary.delayedShipments,

        historicalDelays:
          summary.historicalDelayShipments,

        overdue:
          summary.overdueShipments,

        historicalDelayRate:
          summary.historicalDelayRate,

        averageDeliveryDays:
          summary.averageActualDeliveryDays,

        onTimeRate:
          summary.onTimeDeliveryRate,

        comparableDeliveries:
          summary.comparableDeliveries,
      };
    })
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.route.localeCompare(b.route)
    );
}

function buildServiceInsights(shipments, now) {
  const serviceNames = [
    ...new Set([
      ...SERVICES,

      ...shipments.map(
        (item) =>
          item.deliveryOption || "Unknown"
      ),
    ]),
  ];

  return serviceNames.map((service) => {
    const records = shipments.filter(
      (item) =>
        (item.deliveryOption || "Unknown") ===
        service
    );

    const summary = buildSummary(
      records,
      now
    );

    const charges = records
      .map((item) => item.shippingCharge)
      .filter(
        (value) =>
          value !== null &&
          value !== undefined &&
          value !== "" &&
          Number.isFinite(Number(value)) &&
          Number(value) >= 0
      )
      .map(Number);

    return {
      service,

      count: records.length,

      share: percentage(
        records.length,
        shipments.length
      ),

      delivered:
        summary.deliveredShipments,

      historicalDelays:
        summary.historicalDelayShipments,

      historicalDelayRate:
        summary.historicalDelayRate,

      averageCharge: average(charges),

      averageActualDays:
        summary.averageActualDeliveryDays,

      averageEstimatedDays:
        summary.averageEstimatedDeliveryDays,

      completedDurationSamples:
        summary.actualDurationSampleSize,

      estimatedDurationSamples:
        summary.estimatedDurationSampleSize,

      onTimeRate:
        summary.onTimeDeliveryRate,

      comparableDeliveries:
        summary.comparableDeliveries,
    };
  });
}

function buildVolumeInsights(
  shipments,
  rangeStart,
  rangeEnd
) {
  const daily = new Map();

  const weekdays = new Map(
    WEEKDAYS.map((day) => [day, 0])
  );

  if (rangeStart && rangeEnd) {
    const first = dayKey(rangeStart);
    const last = dayKey(rangeEnd);

    const cursor = new Date(
      `${first}T00:00:00Z`
    );

    const final = new Date(
      `${last}T00:00:00Z`
    );

    while (cursor <= final) {
      daily.set(
        cursor.toISOString().slice(0, 10),
        0
      );

      cursor.setUTCDate(
        cursor.getUTCDate() + 1
      );
    }
  }

  for (const shipment of shipments) {
    const date = dayKey(
      shipment.createdAt
    );

    const weekday = weekdayName(
      shipment.createdAt
    );

    if (date) {
      daily.set(
        date,
        (daily.get(date) || 0) + 1
      );
    }

    if (weekday && weekdays.has(weekday)) {
      weekdays.set(
        weekday,
        weekdays.get(weekday) + 1
      );
    }
  }

  const dailyVolume = [...daily.entries()]
    .map(([date, count]) => ({
      date,
      count,
    }))
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date)
    );

  const weekdayVolume = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ].map((day) => ({
    day,
    count: weekdays.get(day) || 0,
  }));

  const peakDate = dailyVolume
    .filter((item) => item.count > 0)
    .sort(
      (a, b) => b.count - a.count
    )[0] || null;

  const peakWeekday = [...weekdayVolume]
    .filter((item) => item.count > 0)
    .sort(
      (a, b) => b.count - a.count
    )[0] || null;

  return {
    dailyVolume,
    weekdayVolume,
    peakDate,
    peakWeekday,
  };
}

function buildStatusInsights(shipments) {
  const names = [
    ...new Set([
      ...STATUSES,

      ...shipments.map(
        (item) => item.status || "Unknown"
      ),
    ]),
  ];

  return names.map((status) => {
    const count = shipments.filter(
      (item) =>
        (item.status || "Unknown") === status
    ).length;

    return {
      status,
      count,

      share: percentage(
        count,
        shipments.length
      ),
    };
  });
}

function buildStatusActivity(
  shipments,
  rangeStart,
  rangeEnd
) {
  const activity = new Map();

  for (const shipment of shipments) {
    const history = Array.isArray(
      shipment.trackingHistory
    )
      ? shipment.trackingHistory
      : [];

    for (const event of history) {
      const timestamp = validDate(
        event.timestamp
      );

      if (!timestamp) {
        continue;
      }

      if (
        rangeStart &&
        timestamp < rangeStart
      ) {
        continue;
      }

      if (
        rangeEnd &&
        timestamp > rangeEnd
      ) {
        continue;
      }

      const date = dayKey(timestamp);

      if (!activity.has(date)) {
        activity.set(date, {
          date,
          delivered: 0,
          delayed: 0,
          cancelled: 0,
        });
      }

      const record = activity.get(date);

      if (event.status === "Delivered") {
        record.delivered++;
      }

      if (event.status === "Delayed") {
        record.delayed++;
      }

      if (event.status === "Cancelled") {
        record.cancelled++;
      }
    }
  }

  return [...activity.values()].sort(
    (a, b) =>
      a.date.localeCompare(b.date)
  );
}

function buildDeliveryTimeInsights(shipments) {
  const records = shipments
    .filter(
      (item) => item.status === "Delivered"
    )
    .map((item) => {
      const actualDays = durationDays(
        item.createdAt,
        item.actualDelivery
      );

      const estimatedDays = durationDays(
        item.createdAt,
        item.originalEstimatedDelivery
      );

      if (actualDays === null) {
        return null;
      }

      return {
        trackingNumber:
          item.trackingNumber,

        route: getRoute(item),

        service: item.deliveryOption,

        actualDays: round(actualDays),

        estimatedDays:
          estimatedDays === null
            ? null
            : round(estimatedDays),

        differenceDays:
          estimatedDays === null
            ? null
            : round(
                actualDays - estimatedDays
              ),

        onTime:
          isComparableDelivery(item)
            ? isOnTime(item)
            : null,
      };
    })
    .filter(Boolean);

  const comparable = records.filter(
    (item) => item.differenceDays !== null
  );

  const differences = comparable.map(
    (item) => item.differenceDays
  );

  return {
    completedShipments: records,

    averageDifferenceDays:
      average(differences),

    comparableSampleSize:
      comparable.length,

    onTimeCount: records.filter(
      (item) => item.onTime === true
    ).length,

    lateCount: records.filter(
      (item) => item.onTime === false
    ).length,

    unknownCount: records.filter(
      (item) => item.onTime === null
    ).length,
  };
}

function buildAnalytics(
  shipments,
  options = {}
) {
  const now =
    validDate(options.now) ||
    new Date();

  const rangeStart =
    validDate(options.rangeStart);

  const rangeEnd =
    validDate(options.rangeEnd);

  const selected = shipments.filter(
    (item) => {
      const date = validDate(
        item.createdAt
      );

      if (rangeStart && (!date || date < rangeStart)) {
        return false;
      }

      if (rangeEnd && (!date || date > rangeEnd)) {
        return false;
      }

      return true;
    }
  );

  return {
    summary: buildSummary(
      selected,
      now
    ),

    routes: buildRouteInsights(
      selected,
      now
    ),

    services: buildServiceInsights(
      selected,
      now
    ),

    volume: buildVolumeInsights(
      selected,
      rangeStart,
      rangeEnd
    ),

    statuses: buildStatusInsights(
      selected
    ),

    statusActivity: buildStatusActivity(
      selected,
      rangeStart,
      rangeEnd
    ),

    deliveryTimes:
      buildDeliveryTimeInsights(
        selected
      ),
  };
}

module.exports = {
  buildAnalytics,
  buildSummary,
  buildRouteInsights,
  buildServiceInsights,
  buildDeliveryTimeInsights,
  experiencedDelay,
  isOverdue,
  durationDays,
  percentage,
  dayKey,
};