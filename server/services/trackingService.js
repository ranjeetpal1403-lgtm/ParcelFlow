const crypto = require("crypto");

const Shipment = require("../models/Shipment");
const AppError = require("../utils/AppError");

const {
  SHIPMENT_STATUSES,
  TRACKING_STAGES,
  STATUS_DESCRIPTIONS,
} = require("../utils/constants");

const generateTrackingNumber = async () => {
  const date = new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");

  for (let attempt = 0; attempt < 5; attempt++) {
    const random = crypto
      .randomBytes(5)
      .toString("hex")
      .toUpperCase();

    const trackingNumber = `PF-${date}-${random}`;

    const exists = await Shipment.exists({
      trackingNumber,
    });

    if (!exists) {
      return trackingNumber;
    }
  }

  throw new AppError(
    "Unable to generate a unique tracking number",
    500
  );
};

const createTrackingEvent = ({
  status,
  location,
  description,
  timestamp = new Date(),
}) => {
  return {
    status,
    location,
    description:
      description ||
      STATUS_DESCRIPTIONS[status] ||
      "Shipment status updated.",
    timestamp,
  };
};

const getPreviousNormalStatus = (shipment) => {
  const history = [...shipment.trackingHistory].reverse();

  const previousEvent = history.find((event) =>
    TRACKING_STAGES.includes(event.status)
  );

  return previousEvent?.status || "Booked";
};

const getAllowedNextStatuses = (shipment) => {
  const status = shipment.status;

  if (status === "Delivered" || status === "Cancelled") {
    return [];
  }

  if (status === "Delayed") {
    const previousStatus =
      getPreviousNormalStatus(shipment);

    const allowed = [previousStatus];

    if (previousStatus === "Booked") {
      allowed.push("Cancelled");
    }

    return allowed;
  }

  const currentIndex = TRACKING_STAGES.indexOf(status);

  const allowed = [];

  const nextStatus =
    TRACKING_STAGES[currentIndex + 1];

  if (nextStatus) {
    allowed.push(nextStatus);
  }

  allowed.push("Delayed");

  if (status === "Booked") {
    allowed.push("Cancelled");
  }

  return allowed;
};

const updateShipmentStatus = async (
  shipment,
  {
    status,
    location,
    description,
    exceptionReason,
    delayDays = 1,
  }
) => {
  if (!SHIPMENT_STATUSES.includes(status)) {
    throw new AppError("Invalid shipment status", 400);
  }

  const allowedStatuses =
    getAllowedNextStatuses(shipment);

  if (!allowedStatuses.includes(status)) {
    throw new AppError(
      `Cannot change status from ${shipment.status} to ${status}. ` +
        `Allowed statuses: ${allowedStatuses.join(", ") || "None"}`,
      400
    );
  }

  if (status === "Delayed") {
    if (!exceptionReason?.trim()) {
      throw new AppError(
        "An exception reason is required for delayed shipments",
        400
      );
    }

    const days = Number(delayDays);

    if (
      !Number.isInteger(days) ||
      days < 1 ||
      days > 30
    ) {
      throw new AppError(
        "Delay days must be between 1 and 30",
        400
      );
    }

    shipment.exceptionReason = exceptionReason.trim();

    const revisedDate = new Date(
      Math.max(
        new Date(shipment.estimatedDelivery).getTime(),
        Date.now()
      )
    );

    revisedDate.setUTCDate(
      revisedDate.getUTCDate() + days
    );

    shipment.estimatedDelivery = revisedDate;
  } else {
    shipment.exceptionReason = "";
  }

  if (status === "Delivered") {
    shipment.actualDelivery = new Date();
  }

  shipment.status = status;

  shipment.trackingHistory.push(
    createTrackingEvent({
      status,
      location:
        location ||
        shipment.receiver.city,
      description:
        description ||
        (status === "Delayed"
          ? exceptionReason
          : undefined),
    })
  );

  await shipment.save();

  return shipment;
};

module.exports = {
  generateTrackingNumber,
  createTrackingEvent,
  getAllowedNextStatuses,
  updateShipmentStatus,
};