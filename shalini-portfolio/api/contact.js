import process from "node:process";
import nodemailer from "nodemailer";

const normalizeBody = (body) => {
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, email, message, website } = normalizeBody(req.body) || {};

  // Honeypot check
  if (website) {
    return res.status(200).json({ ok: true });
  }

  const safeName = String(name || "").trim();
  const safeEmail = String(email || "")
    .trim()
    .toLowerCase();
  const safeMessage = String(message || "").trim();

  if (/[\r\n]/.test(safeName) || safeName.length < 2 || safeName.length > 120) {
    return res.status(400).json({ error: "Invalid name" });
  }
  if (
    !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(safeEmail) ||
    safeEmail.length > 160
  ) {
    return res.status(400).json({ error: "Invalid email" });
  }
  if (safeMessage.length < 10 || safeMessage.length > 5000) {
    return res.status(400).json({ error: "Invalid message length" });
  }

  const gmailUser = process.env.GMAIL_USER || "shalinishareyasingh@gmail.com";
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
  const toEmail =
    process.env.CONTACT_TO_EMAIL || "shalinishareyasingh@gmail.com";

  if (!gmailAppPassword) {
    return res.status(500).json({
      error: "Email service is unavailable.",
    });
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  });

  const submittedAt = new Date().toISOString();

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact Form" <${gmailUser}>`,
      to: toEmail,
      replyTo: safeEmail,
      subject: `New Portfolio Message from ${safeName}`,
      text: [
        "You received a new message from your portfolio contact form.",
        "",
        `Name: ${safeName}`,
        `Email: ${safeEmail}`,
        `Time: ${submittedAt}`,
        "",
        "Message:",
        safeMessage,
      ].join("\n"),
    });

    // Auto-reply to sender (non-blocking for your primary inbox notification).
    try {
      await transporter.sendMail({
        from: `"Shalini Kumari" <${gmailUser}>`,
        to: safeEmail,
        subject: "Thanks for contacting Shalini Kumari",
        text: [
          `Hi ${safeName},`,
          "",
          "Thanks for reaching out through my portfolio website.",
          "I have received your message and will get back to you soon.",
          "",
          "Your message summary:",
          safeMessage,
          "",
          "Best regards,",
          "Shalini Kumari",
        ].join("\n"),
      });
    } catch {
      // Intentionally ignored so sender mail issues do not fail contact submission.
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({
      error: "Failed to send message",
    });
  }
}
