const test = require("node:test");

const assert = require("node:assert/strict");

const {
  buildAnalytics,
  durationDays,
} = require(
  "../services/shippingAnalyticsService"
);

const {
  generateRecommendations,
} = require(
  "../services/shippingIntelligenceService"
);

const now = "2026-12-10T12:00:00Z";

function makeShipment(overrides = {}) {
  return {
    trackingNumber: "TEST-001",

    sender: {
      city: "Jaipur",
    },

    receiver: {
      city: "Udaipur",
    },

    status: "Booked",

    deliveryOption: "Express",

    shippingCharge: 255,

    createdAt:
      "2026-12-01T10:00:00Z",

    originalEstimatedDelivery:
      "2026-12-04T10:00:00Z",

    estimatedDelivery:
      "2026-12-04T10:00:00Z",

    actualDelivery: null,

    trackingHistory: [],

    ...overrides,
  };
}

test("handles an empty shipment dataset", () => {
  const result = buildAnalytics([], {
    now,
  });

  assert.equal(
    result.summary.totalShipments,
    0
  );

  assert.equal(
    result.summary.onTimeDeliveryRate,
    null
  );

  assert.equal(
    result.summary.averageActualDeliveryDays,
    null
  );

  const recommendations =
    generateRecommendations(result);

  assert.equal(
    recommendations[0].id,
    "no-data"
  );
});

test("calculates delivery duration correctly", () => {
  assert.equal(
    durationDays(
      "2026-12-01T10:00:00Z",
      "2026-12-03T10:00:00Z"
    ),
    2
  );

  assert.equal(
    durationDays(
      "2026-12-03T10:00:00Z",
      "2026-12-01T10:00:00Z"
    ),
    null
  );

  assert.equal(
    durationDays(null, now),
    null
  );
});

test("calculates shipment status counts", () => {
  const shipments = [
    makeShipment(),

    makeShipment({
      status: "Delayed",
    }),

    makeShipment({
      status: "Delivered",
      actualDelivery:
        "2026-12-03T10:00:00Z",
    }),

    makeShipment({
      status: "Cancelled",
    }),
  ];

  const result = buildAnalytics(
    shipments,
    { now }
  );

  assert.equal(
    result.summary.totalShipments,
    4
  );

  assert.equal(
    result.summary.activeShipments,
    2
  );

  assert.equal(
    result.summary.deliveredShipments,
    1
  );

  assert.equal(
    result.summary.cancelledShipments,
    1
  );

  assert.equal(
    result.summary.activeDelayRate,
    25
  );

  const sum = result.statuses.reduce(
    (total, item) =>
      total + item.count,
    0
  );

  assert.equal(sum, 4);
});

test("calculates on-time rate using original estimates", () => {
  const shipments = [
    makeShipment({
      status: "Delivered",

      actualDelivery:
        "2026-12-03T10:00:00Z",
    }),

    makeShipment({
      status: "Delivered",

      actualDelivery:
        "2026-12-06T10:00:00Z",

      estimatedDelivery:
        "2026-12-07T10:00:00Z",
    }),

    makeShipment({
      status: "Delivered",

      actualDelivery: null,
    }),
  ];

  const result = buildAnalytics(
    shipments,
    { now }
  );

  assert.equal(
    result.summary.comparableDeliveries,
    2
  );

  assert.equal(
    result.summary.onTimeDeliveries,
    1
  );

  assert.equal(
    result.summary.lateDeliveries,
    1
  );

  assert.equal(
    result.summary.onTimeDeliveryRate,
    50
  );

  assert.equal(
    result.summary.averageActualDeliveryDays,
    3.5
  );
});

test("retains historical delays after delivery", () => {
  const shipments = [
    makeShipment({
      status: "Delivered",

      actualDelivery:
        "2026-12-06T10:00:00Z",

      trackingHistory: [
        {
          status: "Delayed",
          timestamp:
            "2026-12-02T10:00:00Z",
        },
        {
          status: "In Transit",
          timestamp:
            "2026-12-03T10:00:00Z",
        },
        {
          status: "Delivered",
          timestamp:
            "2026-12-06T10:00:00Z",
        },
      ],
    }),
  ];

  const result = buildAnalytics(
    shipments,
    { now }
  );

  assert.equal(
    result.summary.delayedShipments,
    0
  );

  assert.equal(
    result.summary.historicalDelayShipments,
    1
  );

  assert.equal(
    result.summary.historicalDelayRate,
    100
  );
});

test("does not flag delivered or cancelled shipments as overdue", () => {
  const shipments = [
    makeShipment(),

    makeShipment({
      status: "Delivered",
    }),

    makeShipment({
      status: "Cancelled",
    }),
  ];

  const result = buildAnalytics(
    shipments,
    { now }
  );

  assert.equal(
    result.summary.overdueShipments,
    1
  );
});

test("groups directional routes separately", () => {
  const shipments = [
    makeShipment(),

    makeShipment(),

    makeShipment({
      sender: {
        city: "Udaipur",
      },

      receiver: {
        city: "Jaipur",
      },
    }),
  ];

  const result = buildAnalytics(
    shipments,
    { now }
  );

  assert.equal(
    result.routes.length,
    2
  );

  assert.equal(
    result.routes[0].route,
    "Jaipur → Udaipur"
  );

  assert.equal(
    result.routes[0].count,
    2
  );
});

test("detects recurring route delays", () => {
  const shipments = [
    makeShipment({
      status: "Delayed",
    }),

    makeShipment({
      status: "Delayed",
    }),

    makeShipment(),
  ];

  const result = buildAnalytics(
    shipments,
    { now }
  );

  const recommendations =
    generateRecommendations(result);

  assert.ok(
    recommendations.some(
      (item) =>
        item.title ===
        "Recurring route delays"
    )
  );
});

test("avoids a recurring-delay warning on one shipment alone", () => {
  const result = buildAnalytics(
    [
      makeShipment({
        status: "Delayed",
      }),
    ],
    { now }
  );

  const recommendations =
    generateRecommendations(result);

  assert.equal(
    recommendations.some(
      (item) =>
        item.title ===
        "Recurring route delays"
    ),
    false
  );
});

test("filters bookings by selected dates", () => {
  const shipments = [
    makeShipment({
      createdAt:
        "2026-11-01T10:00:00Z",
    }),

    makeShipment({
      createdAt:
        "2026-12-08T10:00:00Z",
    }),
  ];

  const result = buildAnalytics(
    shipments,
    {
      now,

      rangeStart:
        "2026-12-04T00:00:00+05:30",

      rangeEnd: now,
    }
  );

  assert.equal(
    result.summary.totalShipments,
    1
  );

  assert.equal(
    result.volume.dailyVolume.length,
    7
  );
});

test("groups bookings by Indian calendar date", () => {
  const result = buildAnalytics(
    [
      makeShipment({
        createdAt:
          "2026-12-01T20:00:00Z",
      }),
    ],
    { now }
  );

  assert.equal(
    result.volume.dailyVolume[0].date,
    "2026-12-02"
  );
});