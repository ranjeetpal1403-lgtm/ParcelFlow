const express = require("express");
const { body, param } = require("express-validator");

const {
  estimateShipment,
  createShipment,
  getShipments,
  trackShipment,
  getShipmentById,
  changeShipmentStatus,
  updateDeliveryInstructions,
} = require("../controllers/shipmentController");

const validateRequest = require(
  "../middleware/validateRequest"
);

const {
  SHIPMENT_STATUSES,
  DELIVERY_OPTIONS,
  PARCEL_TYPES,
  PARCEL_SIZES,
} = require("../utils/constants");

const router = express.Router();

const contactValidation = (prefix) => [
  body(`${prefix}.name`)
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 100 })
    .withMessage("A valid name is required"),

  body(`${prefix}.phone`)
    .isString()
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Enter a valid 10-digit mobile number"),

  body(`${prefix}.email`)
    .optional({ values: "falsy" })
    .isEmail()
    .withMessage("Enter a valid email address"),

  body(`${prefix}.address`)
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 300 })
    .withMessage("A valid address is required"),

  body(`${prefix}.city`)
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 80 })
    .withMessage("City is required"),

  body(`${prefix}.state`)
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 80 })
    .withMessage("State is required"),

  body(`${prefix}.pincode`)
    .isString()
    .trim()
    .matches(/^[1-9]\d{5}$/)
    .withMessage("Enter a valid 6-digit PIN code"),
];

const parcelValidation = [
  body("parcel.type")
    .isIn(PARCEL_TYPES)
    .withMessage("Invalid parcel type"),

  body("parcel.size")
    .isIn(PARCEL_SIZES)
    .withMessage("Invalid parcel size"),

  body("parcel.weight")
    .isFloat({ min: 0.1, max: 50 })
    .withMessage("Weight must be between 0.1 and 50 kg")
    .toFloat(),

  body("parcel.length")
    .optional()
    .isFloat({ min: 0, max: 200 })
    .toFloat(),

  body("parcel.width")
    .optional()
    .isFloat({ min: 0, max: 200 })
    .toFloat(),

  body("parcel.height")
    .optional()
    .isFloat({ min: 0, max: 200 })
    .toFloat(),

  body("parcel.description")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 }),
];

const deliveryValidation = [
  body("deliveryOption")
    .optional()
    .isIn(DELIVERY_OPTIONS)
    .withMessage("Invalid delivery option"),
];

const estimateValidation = [
  body("sender.city")
    .isString()
    .trim()
    .notEmpty(),

  body("sender.state")
    .isString()
    .trim()
    .notEmpty(),

  body("receiver.city")
    .isString()
    .trim()
    .notEmpty(),

  body("receiver.state")
    .isString()
    .trim()
    .notEmpty(),

  ...parcelValidation,
  ...deliveryValidation,
];

const bookingValidation = [
  ...contactValidation("sender"),
  ...contactValidation("receiver"),
  ...parcelValidation,
  ...deliveryValidation,

  body("deliveryInstructions")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 }),
];

const idValidation = [
  param("id")
    .isMongoId()
    .withMessage("Invalid shipment ID"),
];

// Calculate shipping estimate
router.post(
  "/estimate",
  estimateValidation,
  validateRequest,
  estimateShipment
);

// Track a shipment
router.get(
  "/track/:trackingNumber",
  param("trackingNumber")
    .trim()
    .isLength({ min: 4, max: 60 }),
  validateRequest,
  trackShipment
);

// Create a shipment
router.post(
  "/",
  bookingValidation,
  validateRequest,
  createShipment
);

// Retrieve all shipments
router.get("/", getShipments);

// Retrieve one shipment
router.get(
  "/:id",
  idValidation,
  validateRequest,
  getShipmentById
);

// Update shipment status
router.patch(
  "/:id/status",

  idValidation,

  body("status")
    .isIn(SHIPMENT_STATUSES)
    .withMessage("Invalid shipment status"),

  body("location")
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 150 }),

  body("description")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 }),

  body("exceptionReason")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 }),

  body("delayDays")
    .optional()
    .isInt({ min: 1, max: 30 })
    .toInt(),

  validateRequest,
  changeShipmentStatus
);

// Update delivery instructions
router.patch(
  "/:id/instructions",

  idValidation,

  body("deliveryInstructions")
    .isString()
    .trim()
    .isLength({ max: 500 }),

  validateRequest,
  updateDeliveryInstructions
);

module.exports = router;