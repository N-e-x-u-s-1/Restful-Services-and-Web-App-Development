const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587", 10),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const appName = process.env.APP_NAME || "FSM";

async function sendMail({ to, subject, html, text }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("SMTP not configured, skipping email to:", to);
    return { skipped: true };
  }
  return transporter.sendMail({
    from: process.env.SMTP_FROM || `${appName} <${process.env.SMTP_USER}>`,
    to,
    subject: `[${appName}] ${subject}`,
    html,
    text: text || html.replace(/<[^>]+>/g, ""),
  });
}

async function sendOtpEmail(email, otp) {
  return sendMail({
    to: email,
    subject: "Verify your email",
    html: `
      <h2>${appName} - Email Verification</h2>
      <p>Your verification code is:</p>
      <h1 style="letter-spacing:8px;font-size:32px;">${otp}</h1>
      <p>This code expires in 10 minutes.</p>
      <p>If you did not request this, please ignore this email.</p>
    `,
  });
}

async function sendPasswordResetEmail(email, token) {
  const frontend = process.env.FRONTEND_URL || "http://localhost:3000";
  const link = `${frontend}/reset-password?token=${token}`;
  return sendMail({
    to: email,
    subject: "Password reset request",
    html: `
      <h2>${appName} - Password Reset</h2>
      <p>Click the link below to reset your password (expires in 1 hour):</p>
      <p><a href="${link}">${link}</a></p>
      <p>If you did not request this, please ignore this email.</p>
    `,
  });
}

async function sendInspectionNotification(email, details) {
  return sendMail({
    to: email,
    subject: "Inspection scheduled",
    html: `
      <h2>${appName} - Inspection Scheduled</h2>
      <p>A fire extinguisher inspection has been scheduled.</p>
      <ul>
        <li><strong>Serial:</strong> ${details.serialNumber}</li>
        <li><strong>Location:</strong> ${details.location}</li>
        <li><strong>Date:</strong> ${details.scheduledDate}</li>
        <li><strong>Time:</strong> ${details.scheduledTime}</li>
      </ul>
    `,
  });
}

module.exports = {
  sendMail,
  sendOtpEmail,
  sendPasswordResetEmail,
  sendInspectionNotification,
};
