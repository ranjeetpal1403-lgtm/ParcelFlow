const crypto = require("node:crypto");

function hash(value) {
  return crypto
    .createHash("sha256")
    .update(value)
    .digest();
}

function isValidDemoToken(token) {
  const expected =
    process.env.DEMO_ACCESS_KEY || "";

  if (
    !expected ||
    typeof token !== "string" ||
    token.length > 512
  ) {
    return false;
  }

  return crypto.timingSafeEqual(
    hash(token),
    hash(expected)
  );
}

function requireDemoAccess(req, res, next) {
  if (req.method === "OPTIONS") {
    return next();
  }

  const enabled =
    process.env.NODE_ENV === "production" ||
    process.env.DEMO_ACCESS_ENABLED === "true";

  if (!enabled) {
    return next();
  }

  if (!process.env.DEMO_ACCESS_KEY) {
    return res.status(503).json({
      success: false,
      message:
        "Demonstration access is not configured.",
    });
  }

  const authorization =
    req.get("Authorization") || "";

  const match = authorization.match(
    /^Bearer ([^\s]+)$/i
  );

  if (!match || !isValidDemoToken(match[1])) {
    res.set(
      "WWW-Authenticate",
      "Bearer"
    );

    return res.status(401).json({
      success: false,
      message:
        "A valid demonstration access key is required.",
    });
  }

  return next();
}

module.exports = {
  requireDemoAccess,
  isValidDemoToken,
};