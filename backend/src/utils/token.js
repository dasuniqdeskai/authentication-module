const crypto = require("crypto");

// Generate a random verification token and expiry date (24 hours by default)
function generateVerificationToken(ttlHours = 24) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + ttlHours * 60 * 60 * 1000);
  return { token, expires };
}

module.exports = { generateVerificationToken };
