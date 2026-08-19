const jwt = require("jsonwebtoken");
require("dotenv").config();

function getSecret(name) {
  const secret = process.env[name];
  if (!secret) {
    throw new Error(`${name} is not configured`);
  }
  return secret;
}

function getSubject(userId) {
  if (userId === undefined || userId === null) {
    throw new Error("User ID is required");
  }
  return String(userId);
}

function generateAccessToken(userId) {
  return jwt.sign({}, getSecret("JWT_ACCESS_SECRET"), {
    subject: getSubject(userId),
    expiresIn: "15m",
  });
}

function generateRefreshToken(userId) {
  return jwt.sign({}, getSecret("JWT_REFRESH_SECRET"), {
    subject: getSubject(userId),
    expiresIn: "7d",
  });
}

module.exports = { generateAccessToken, generateRefreshToken };
