const Shipment = require("../models/Shipment");

const {
  buildAnalytics,
  dayKey,
} = require(
  "../services/shippingAnalyticsService"
);

const {
  generateRecommendations,
} = require(
  "../services/shippingIntelligenceService"
);

const ALLOWED_RANGES = [
  "7",
  "30",
  "90",
  "365",
  "all",
];

function getDateRange(range) {
  const now = new Date();

  if (range === "all") {
    return {
      now,
      rangeStart: null,
      rangeEnd: now,
    };
  }

  const days = Number(range);

  const today = dayKey(now);

  // Start of the current calendar day in IST.
  const start = new Date(
    `${today}T00:00:00+05:30`
  );

  start.setUTCDate(
    start.getUTCDate() - (days - 1)
  );

  return {
    now,
    rangeStart: start,
    rangeEnd: now,
  };
}

async function getShippingInsights(
  req,
  res,
  next
) {
  try {
    const range =
      req.query.range || "all";

    if (
      typeof range !== "string" ||
      !ALLOWED_RANGES.includes(range)
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Invalid range. Use 7, 30, 90, 365 or all.",
      });
    }

    const dates = getDateRange(range);

    const dateFilter = {
      $lte: dates.rangeEnd,
    };

    if (dates.rangeStart) {
      dateFilter.$gte =
        dates.rangeStart;
    }

    const shipments = await Shipment
      .find({
        createdAt: dateFilter,
      })
      .select(
        [
          "-_id",
          "trackingNumber",
          "sender.city",
          "receiver.city",
          "status",
          "deliveryOption",
          "shippingCharge",
          "createdAt",
          "estimatedDelivery",
          "originalEstimatedDelivery",
          "actualDelivery",
          "trackingHistory.status",
          "trackingHistory.timestamp",
        ].join(" ")
      )
      .sort({
        createdAt: 1,
      })
      .lean();

    const analytics = buildAnalytics(
      shipments,
      dates
    );

    const recommendations =
      generateRecommendations(
        analytics
      );

    return res.status(200).json({
      success: true,

      message:
        "Shipping insights retrieved successfully.",

      data: {
        range,

        generatedAt:
          dates.now.toISOString(),

        period: {
          start:
            dates.rangeStart
              ?.toISOString() || null,

          end:
            dates.rangeEnd.toISOString(),

          timezone: "Asia/Kolkata",
        },

        ...analytics,

        recommendations,

        methodology: {
          type:
            "Rule-based statistical intelligence",

          dataSource:
            "MongoDB shipment records",

          dateBasis:
            "Shipment booking date",

          onTimeBasis:
            "Actual delivery compared with original delivery estimate",

          statusTrendBasis:
            "Recorded tracking events from the selected shipment cohort",

          limitations:
            "Historical demonstration patterns are not guaranteed predictions of future delivery outcomes.",
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getShippingInsights,
};