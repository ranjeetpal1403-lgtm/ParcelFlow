const mongoose = require("mongoose");

const {
  SHIPMENT_STATUSES,
  DELIVERY_OPTIONS,
  PARCEL_TYPES,
  PARCEL_SIZES,
  SHIPPING_ZONES,
} = require("../utils/constants");

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      validate: {
        validator: (value) =>
          !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: "Invalid email address",
      },
    },

    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    state: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
      match: /^[1-9]\d{5}$/,
    },
  },
  {
    _id: false,
  }
);

const parcelSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: PARCEL_TYPES,
      required: true,
    },

    size: {
      type: String,
      enum: PARCEL_SIZES,
      required: true,
    },

    weight: {
      type: Number,
      required: true,
      min: 0.1,
      max: 50,
    },

    length: {
      type: Number,
      default: 0,
      min: 0,
      max: 200,
    },

    width: {
      type: Number,
      default: 0,
      min: 0,
      max: 200,
    },

    height: {
      type: Number,
      default: 0,
      min: 0,
      max: 200,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
  },
  {
    _id: false,
  }
);

const trackingEventSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: SHIPMENT_STATUSES,
    required: true,
  },

  location: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150,
  },

  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500,
  },

  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const shipmentSchema = new mongoose.Schema(
  {
    trackingNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    sender: {
      type: contactSchema,
      required: true,
    },

    receiver: {
      type: contactSchema,
      required: true,
    },

    parcel: {
      type: parcelSchema,
      required: true,
    },

    deliveryOption: {
      type: String,
      enum: DELIVERY_OPTIONS,
      default: "Standard",
      required: true,
    },

    shippingZone: {
      type: String,
      enum: SHIPPING_ZONES,
      required: true,
    },

    shippingCharge: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: SHIPMENT_STATUSES,
      default: "Booked",
    },

    estimatedDelivery: {
      type: Date,
      required: true,
    },

    originalEstimatedDelivery: {
      type: Date,
      required: true,
    },

    actualDelivery: {
      type: Date,
      default: null,
    },

    trackingHistory: {
      type: [trackingEventSchema],
      default: [],
    },

    deliveryInstructions: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    exceptionReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    source: {
      type: String,
      enum: ["demo", "user"],
      default: "user",
    },
  },

  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

shipmentSchema.index({ status: 1 });
shipmentSchema.index({ createdAt: -1 });
shipmentSchema.index({
  "sender.city": 1,
  "receiver.city": 1,
});

module.exports = mongoose.model(
  "Shipment",
  shipmentSchema
);