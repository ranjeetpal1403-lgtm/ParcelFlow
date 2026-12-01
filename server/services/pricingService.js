const AppError = require("../utils/AppError");

const {
  DELIVERY_OPTIONS,
  PARCEL_TYPES,
  PARCEL_SIZES,
} = require("../utils/constants");

const BASE_CHARGES = {
  Local: 40,
  Regional: 80,
  National: 130,
};

const SIZE_CHARGES = {
  Small: 0,
  Medium: 20,
  Large: 50,
  "Extra Large": 100,
};

const SERVICE_MULTIPLIERS = {
  Standard: 1,
  Express: 1.5,
  Priority: 2,
};

const DELIVERY_WINDOWS = {
  Local: {
    Standard: { min: 1, max: 2 },
    Express: { min: 1, max: 1 },
    Priority: { min: 1, max: 1 },
  },

  Regional: {
    Standard: { min: 3, max: 4 },
    Express: { min: 2, max: 3 },
    Priority: { min: 1, max: 2 },
  },

  National: {
    Standard: { min: 4, max: 6 },
    Express: { min: 2, max: 3 },
    Priority: { min: 1, max: 2 },
  },
};

const normalize = (value) => {
  return String(value || "").trim().toLowerCase();
};

const determineShippingZone = (sender, receiver) => {
  const sameCity =
    normalize(sender.city) === normalize(receiver.city);

  const sameState =
    normalize(sender.state) === normalize(receiver.state);

  if (sameCity && sameState) {
    return "Local";
  }

  if (sameState) {
    return "Regional";
  }

  return "National";
};

const calculateVolumetricWeight = (parcel) => {
  const length = Number(parcel.length || 0);
  const width = Number(parcel.width || 0);
  const height = Number(parcel.height || 0);

  return (length * width * height) / 5000;
};

const calculateShippingCharge = ({
  sender,
  receiver,
  parcel,
  deliveryOption = "Standard",
  bookingDate = new Date(),
}) => {
  if (
    !sender?.city ||
    !sender?.state ||
    !receiver?.city ||
    !receiver?.state
  ) {
    throw new AppError(
      "Sender and receiver city and state are required",
      400
    );
  }

  if (!parcel) {
    throw new AppError("Parcel details are required", 400);
  }

  const weight = Number(parcel.weight);

  if (
    !Number.isFinite(weight) ||
    weight < 0.1 ||
    weight > 50
  ) {
    throw new AppError(
      "Parcel weight must be between 0.1 and 50 kg",
      400
    );
  }

  if (!DELIVERY_OPTIONS.includes(deliveryOption)) {
    throw new AppError("Invalid delivery option", 400);
  }

  if (!PARCEL_TYPES.includes(parcel.type)) {
    throw new AppError("Invalid parcel type", 400);
  }

  if (!PARCEL_SIZES.includes(parcel.size)) {
    throw new AppError("Invalid parcel size", 400);
  }

  const dimensions = [
    Number(parcel.length || 0),
    Number(parcel.width || 0),
    Number(parcel.height || 0),
  ];

  if (
    dimensions.some(
      (value) =>
        !Number.isFinite(value) ||
        value < 0 ||
        value > 200
    )
  ) {
    throw new AppError(
      "Parcel dimensions must be between 0 and 200 cm",
      400
    );
  }

  if (
    dimensions.some((value) => value > 0) &&
    dimensions.some((value) => value === 0)
  ) {
    throw new AppError(
      "Provide all three parcel dimensions or leave all empty",
      400
    );
  }

  const shippingZone = determineShippingZone(
    sender,
    receiver
  );

  const volumetricWeight =
    calculateVolumetricWeight(parcel);

  const chargeableWeight = Math.max(
    weight,
    volumetricWeight
  );

  const baseCharge = BASE_CHARGES[shippingZone];

  const weightCharge = chargeableWeight * 35;

  const sizeCharge = SIZE_CHARGES[parcel.size];

  const fragileCharge =
    parcel.type === "Fragile" ? 50 : 0;

  const serviceMultiplier =
    SERVICE_MULTIPLIERS[deliveryOption];

  const subtotal =
    baseCharge +
    weightCharge +
    sizeCharge +
    fragileCharge;

  const total = Math.round(
    subtotal * serviceMultiplier
  );

  const deliveryWindow =
    DELIVERY_WINDOWS[shippingZone][deliveryOption];

  const estimatedDelivery = new Date(bookingDate);

  estimatedDelivery.setUTCDate(
    estimatedDelivery.getUTCDate() +
      deliveryWindow.max
  );

  return {
    shippingZone,
    deliveryOption,
    currency: "INR",

    actualWeight: weight,

    volumetricWeight: Number(
      volumetricWeight.toFixed(2)
    ),

    chargeableWeight: Number(
      chargeableWeight.toFixed(2)
    ),

    breakdown: {
      baseCharge,
      weightCharge: Number(weightCharge.toFixed(2)),
      sizeCharge,
      fragileCharge,
      serviceMultiplier,
    },

    total,
    estimatedDeliveryDays: deliveryWindow,
    estimatedDelivery,
  };
};

module.exports = {
  determineShippingZone,
  calculateVolumetricWeight,
  calculateShippingCharge,
};