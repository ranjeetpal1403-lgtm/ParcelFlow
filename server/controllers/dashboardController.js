const Shipment = require("../models/Shipment");
const Address = require("../models/Address");

const asyncHandler = require("../utils/asyncHandler");

// GET /api/dashboard
const getDashboard = asyncHandler(
  async (req, res) => {
    const now = new Date();

    const startOfWeek = new Date(now);

    startOfWeek.setUTCHours(0, 0, 0, 0);
    startOfWeek.setUTCDate(
      startOfWeek.getUTCDate() - 6
    );

    const [
      statusRows,
      recentShipments,
      addressCount,
      overdueCount,
      volumeRows,
      revenueRows,
    ] = await Promise.all([
      Shipment.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Shipment.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select(
          "trackingNumber sender.city receiver.city " +
          "status shippingCharge deliveryOption " +
          "estimatedDelivery createdAt"
        ),

      Address.countDocuments(),

      Shipment.countDocuments({
        status: {
          $nin: ["Delivered", "Cancelled"],
        },
        estimatedDelivery: { $lt: now },
      }),

      Shipment.aggregate([
        {
          $match: {
            createdAt: {
              $gte: startOfWeek,
              $lte: now,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: { _id: 1 },
        },
      ]),

      Shipment.aggregate([
        {
          $match: {
            status: { $ne: "Cancelled" },
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$shippingCharge",
            },
          },
        },
      ]),
    ]);

    const statusCounts = Object.fromEntries(
      statusRows.map((row) => [
        row._id,
        row.count,
      ])
    );

    const totalShipments = statusRows.reduce(
      (sum, row) => sum + row.count,
      0
    );

    const delivered =
      statusCounts.Delivered || 0;

    const cancelled =
      statusCounts.Cancelled || 0;

    const delayed =
      statusCounts.Delayed || 0;

    const inTransit =
      statusCounts["In Transit"] || 0;

    const active =
      totalShipments - delivered - cancelled;

    const volumeMap = Object.fromEntries(
      volumeRows.map((row) => [
        row._id,
        row.count,
      ])
    );

    const shipmentVolume = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);

      date.setUTCDate(
        startOfWeek.getUTCDate() + i
      );

      const key = date
        .toISOString()
        .slice(0, 10);

      shipmentVolume.push({
        date: key,
        day: date.toLocaleDateString(
          "en-IN",
          {
            weekday: "short",
            timeZone: "UTC",
          }
        ),
        count: volumeMap[key] || 0,
      });
    }

    const deliveryRate =
      totalShipments - cancelled > 0
        ? Number(
            (
              (delivered /
                (totalShipments - cancelled)) *
              100
            ).toFixed(1)
          )
        : 0;

    res.status(200).json({
      success: true,

      data: {
        stats: {
          totalShipments,
          active,
          inTransit,
          delivered,
          delayed,
          cancelled,
          overdue: overdueCount,
          savedAddresses: addressCount,
          totalShippingCharges:
            revenueRows[0]?.total || 0,
          deliveryRate,
        },

        statusDistribution:
          statusRows.map((row) => ({
            status: row._id,
            count: row.count,
          })),

        shipmentVolume,

        recentShipments,
      },
    });
  }
);

module.exports = {
  getDashboard,
};