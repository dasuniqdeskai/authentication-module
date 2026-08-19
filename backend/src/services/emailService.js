const nodemailer = require("nodemailer");
require("dotenv").config();

// Parse SMTP configuration from environment variables.
const smtpHost = process.env.SMTP_HOST;
const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : undefined;
const smtpSecure = String(process.env.SMTP_SECURE).toLowerCase() === "true";
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

// Only provide auth when both user and pass are present.
const auth = smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined;

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth,
});

// Safe check: report whether SMTP credentials are present (true/false).
// This DOES NOT reveal the actual values of the credentials.
function isSmtpConfigured() {
  return {
    smtpUserConfigured: Boolean(smtpUser),
    smtpPassConfigured: Boolean(smtpPass),
    ready: Boolean(smtpUser && smtpPass && smtpHost && smtpPort !== undefined),
  };
}

// Send verification email including temporary password and verification link
async function sendVerificationEmail({ to, name, tempPassword, token }) {
  const base = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
  const verifyUrl = `${base}/auth/verify-email?token=${token}&email=${encodeURIComponent(to)}`;

  const mailOptions = {
    from: process.env.EMAIL_FROM || smtpUser || "no-reply@localhost",
    to,
    subject: "Verify your email",
    html: `
      <p>Hi ${name || "user"},</p>
      <p>Your account has been created. Use the temporary password below to log in, then change it:</p>
      <p><strong>${tempPassword}</strong></p>
      <p>Click the link to verify your email:</p>
      <p><a href="${verifyUrl}">${verifyUrl}</a></p>
      <p>If you did not request this, ignore this email.</p>
    `,
  };

  // Send the email. Errors will propagate so the caller can log them without
  // exposing secrets to API clients.
  await transporter.sendMail(mailOptions);
}

module.exports = { sendVerificationEmail, isSmtpConfigured };
