const express = require("express");

const {
  getShippingInsights,
} = require("../controllers/shippingInsightsController");

const router = express.Router();

router.get("/", getShippingInsights);

module.exports = router;