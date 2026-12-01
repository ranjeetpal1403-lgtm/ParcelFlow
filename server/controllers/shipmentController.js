const Shipment = require("../models/Shipment");

const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const {
  SHIPMENT_STATUSES,
} = require("../utils/constants");

const {
  calculateShippingCharge,
} = require("../services/pricingService");

const {
  generateTrackingNumber,
  createTrackingEvent,
  getAllowedNextStatuses,
  updateShipmentStatus,
} = require("../services/trackingService");

const escapeRegex = (value) => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// POST /api/shipments/estimate
const estimateShipment = asyncHandler(
  async (req, res) => {
    const estimate = calculateShippingCharge(
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Shipping estimate calculated",
      data: estimate,
    });
  }
);

// POST /api/shipments
const createShipment = asyncHandler(
  async (req, res) => {
    const {
      sender,
      receiver,
      parcel,
      deliveryOption = "Standard",
      deliveryInstructions = "",
    } = req.body;

    const estimate = calculateShippingCharge({
      sender,
      receiver,
      parcel,
      deliveryOption,
    });

    const trackingNumber =
      await generateTrackingNumber();

    const shipment = await Shipment.create({
      trackingNumber,
      sender,
      receiver,
      parcel,
      deliveryOption,

      shippingZone: estimate.shippingZone,

      shippingCharge: estimate.total,

      estimatedDelivery:
        estimate.estimatedDelivery,

      originalEstimatedDelivery:
        estimate.estimatedDelivery,

      deliveryInstructions,

      status: "Booked",
      source: "user",

      trackingHistory: [
        createTrackingEvent({
          status: "Booked",
          location: sender.city,
          description:
            "Shipment booking confirmed successfully.",
        }),
      ],
    });

    res.status(201).json({
      success: true,
      message: "Shipment booked successfully",
      data: shipment,
    });
  }
);

// GET /api/shipments
const getShipments = asyncHandler(
  async (req, res) => {
    const status = String(
      req.query.status || ""
    ).trim();

    const search = String(
      req.query.search || ""
    ).trim().slice(0, 100);

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        parseInt(req.query.limit, 10) || 20
      )
    );

    const filter = {};

    if (status && status !== "All") {
      if (!SHIPMENT_STATUSES.includes(status)) {
        throw new AppError(
          "Invalid status filter",
          400
        );
      }

      filter.status = status;
    }

    if (search) {
      const pattern = new RegExp(
        escapeRegex(search),
        "i"
      );

      filter.$or = [
        { trackingNumber: pattern },
        { "sender.name": pattern },
        { "receiver.name": pattern },
        { "sender.city": pattern },
        { "receiver.city": pattern },
      ];
    }

    const [shipments, total] = await Promise.all([
      Shipment.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Shipment.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: "Shipments retrieved successfully",
      data: shipments,

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  }
);

// GET /api/shipments/track/:trackingNumber
const trackShipment = asyncHandler(
  async (req, res) => {
    const trackingNumber =
      req.params.trackingNumber
        .trim()
        .toUpperCase();

    const shipment = await Shipment.findOne({
      trackingNumber,
    }).select(
      "trackingNumber sender.city sender.state " +
      "receiver.city receiver.state parcel.type " +
      "parcel.size deliveryOption shippingZone " +
      "status estimatedDelivery " +
      "originalEstimatedDelivery actualDelivery " +
      "trackingHistory exceptionReason " +
      "createdAt updatedAt"
    );

    if (!shipment) {
      throw new AppError(
        "No shipment found for this tracking number",
        404
      );
    }

    res.status(200).json({
      success: true,
      message: "Shipment located successfully",
      data: shipment,
    });
  }
);

// GET /api/shipments/:id
const getShipmentById = asyncHandler(
  async (req, res) => {
    const shipment = await Shipment.findById(
      req.params.id
    );

    if (!shipment) {
      throw new AppError(
        "Shipment not found",
        404
      );
    }

    res.status(200).json({
      success: true,
      data: shipment,
      allowedNextStatuses:
        getAllowedNextStatuses(shipment),
    });
  }
);

// PATCH /api/shipments/:id/status
const changeShipmentStatus = asyncHandler(
  async (req, res) => {
    const shipment = await Shipment.findById(
      req.params.id
    );

    if (!shipment) {
      throw new AppError(
        "Shipment not found",
        404
      );
    }

    const updatedShipment =
      await updateShipmentStatus(
        shipment,
        req.body
      );

    res.status(200).json({
      success: true,
      message:
        "Shipment status updated successfully",
      data: updatedShipment,
      allowedNextStatuses:
        getAllowedNextStatuses(updatedShipment),
    });
  }
);

// PATCH /api/shipments/:id/instructions
const updateDeliveryInstructions = asyncHandler(
  async (req, res) => {
    const shipment = await Shipment.findById(
      req.params.id
    );

    if (!shipment) {
      throw new AppError(
        "Shipment not found",
        404
      );
    }

    if (
      ["Delivered", "Cancelled"].includes(
        shipment.status
      )
    ) {
      throw new AppError(
        "Cannot modify a completed or cancelled shipment",
        400
      );
    }

    shipment.deliveryInstructions =
      req.body.deliveryInstructions;

    await shipment.save();

    res.status(200).json({
      success: true,
      message:
        "Delivery instructions updated successfully",
      data: shipment,
    });
  }
);

module.exports = {
  estimateShipment,
  createShipment,
  getShipments,
  trackShipment,
  getShipmentById,
  changeShipmentStatus,
  updateDeliveryInstructions,
};