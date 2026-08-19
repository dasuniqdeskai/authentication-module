const bcrypt = require("bcrypt");
const crypto = require("crypto");
const User = require("../models/User");
const { generateTempPassword } = require("../utils/password");
const { generateVerificationToken } = require("../utils/token");
const { generateAccessToken, generateRefreshToken } = require("../utils/jwt");
const emailService = require("../services/emailService");

// Controller for authentication-related actions
// Implements POST /auth/register
async function register(req, res) {
  try {
    const { name, email, mobileNumber, nic } = req.body || {};

    // 1) Validate required fields
    if (!name || !email || !mobileNumber || !nic) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2) Check whether a user already exists with the same email
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "User with that email already exists" });
    }

    // 3) Generate a strong temporary password automatically
    const tempPassword = generateTempPassword(12);

    // 4) Hash the temporary password using bcrypt before saving
    const saltRounds = 10;
    const hashed = await bcrypt.hash(tempPassword, saltRounds);

    // 5) Generate an email verification token using crypto
    const { token: verificationToken, expires } = generateVerificationToken();

    // 6) Save the user in MongoDB with required fields
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      mobileNumber: mobileNumber.trim(),
      nic: nic.trim(),
      password: hashed,
      role: "user",
      isEmailVerified: false,
      emailVerificationToken: verificationToken,
      emailVerificationExpires: expires,
    });

    await user.save();

    // 7) Send a verification email using Nodemailer containing temp password and link
    try {
      await emailService.sendVerificationEmail({
        to: user.email,
        name: user.name,
        tempPassword,
        token: verificationToken,
      });
    } catch (emailErr) {
      // Log the email error for debugging (do not expose details to clients)
      console.error("Failed to send verification email:", emailErr);
      // If email fails, we still created the user; return a generic message
      return res.status(201).json({
        message: "User created but failed to send verification email. Contact support.",
      });
    }

    // 8) Return success response when user is created
    return res.status(201).json({ message: "User created. Verification email sent." });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ message: "An error occurred while registering the user" });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    const authenticationError = { message: "Authentication failed" };

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json(authenticationError);
    }

    if (!user.isEmailVerified) {
      return res.status(401).json(authenticationError);
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await user.save();

    return res.status(200).json({
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "An error occurred while logging in" });
  }
}

module.exports = { register, login };
