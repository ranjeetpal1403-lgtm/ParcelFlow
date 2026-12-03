const express = require("express");

const {
  isValidDemoToken,
} = require("../middleware/demoAccess");

const router = express.Router();

router.post("/verify", (req, res) => {
  const token = req.body?.token;

  const enabled =
    process.env.NODE_ENV === "production" ||
    process.env.DEMO_ACCESS_ENABLED === "true";

  if (!enabled) {
    return res.status(200).json({
      success: true,
      message:
        "Development access is enabled.",
    });
  }

  if (!process.env.DEMO_ACCESS_KEY) {
    return res.status(503).json({
      success: false,
      message:
        "Demonstration access is unavailable.",
    });
  }

  if (!isValidDemoToken(token)) {
    return res.status(401).json({
      success: false,
      message: "Invalid demonstration access key.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Access granted.",
  });
});

module.exports = router;