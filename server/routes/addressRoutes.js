const express = require("express");
const { body, param } = require("express-validator");

const {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} = require("../controllers/addressController");

const validateRequest = require(
  "../middleware/validateRequest"
);

const {
  ADDRESS_TYPES,
} = require("../utils/constants");

const router = express.Router();

const addressValidation = [
  body("label")
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 50 }),

  body("name")
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 100 }),

  body("phone")
    .isString()
    .trim()
    .matches(/^[6-9]\d{9}$/),

  body("email")
    .optional({ values: "falsy" })
    .isEmail(),

  body("address")
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 300 }),

  body("city")
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 80 }),

  body("state")
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 80 }),

  body("pincode")
    .isString()
    .trim()
    .matches(/^[1-9]\d{5}$/),

  body("type")
    .optional()
    .isIn(ADDRESS_TYPES),

  body("instructions")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 }),

  body("isDefault")
    .optional()
    .isBoolean()
    .toBoolean(),
];

router.get("/", getAddresses);

router.post(
  "/",
  addressValidation,
  validateRequest,
  createAddress
);

router.put(
  "/:id",
  param("id").isMongoId(),
  addressValidation,
  validateRequest,
  updateAddress
);

router.delete(
  "/:id",
  param("id").isMongoId(),
  validateRequest,
  deleteAddress
);

module.exports = router;