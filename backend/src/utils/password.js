const crypto = require("crypto");

// Generate a strong temporary password. Uses crypto random bytes and a character set.
function generateTempPassword(length = 12) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?";
  const bytes = crypto.randomBytes(length);
  const result = new Array(length);
  for (let i = 0; i < length; i++) {
    // Map random byte to chars index
    result[i] = chars[bytes[i] % chars.length];
  }
  return result.join("");
}

module.exports = { generateTempPassword };
