import { Router } from "express";
import { load, save } from "../store.js";
import { sendMail, contactMailConfig } from "../smtp.js";

const router = Router();

const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const entry = hits.get(ip) || { count: 0, windowStart: now };
  if (now - entry.windowStart > RATE_LIMIT.windowMs) {
    entry.count = 0;
    entry.windowStart = now;
  }
  entry.count += 1;
  hits.set(ip, entry);
  if (hits.size > 10000) {
    const cutoff = now - RATE_LIMIT.windowMs;
    for (const [key, value] of hits) {
      if (value.windowStart < cutoff) hits.delete(key);
    }
  }
  return entry.count > RATE_LIMIT.max;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());
}

router.post("/", async (req, res) => {
  const { name, email, message, website } = req.body ?? {};

  if (website) {
    return res.status(200).json({ ok: true });
  }

  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim();
  const cleanMessage = String(message || "").trim();

  if (!cleanName || !isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: "Please provide a valid name and email" });
  }
  if (cleanMessage.length < 10 || cleanMessage.length > 5000) {
    return res.status(400).json({ error: "Message must be between 10 and 5000 characters" });
  }

  const ip = req.ip || req.socket.remoteAddress || "unknown";
  if (rateLimited(ip)) {
    return res.status(429).json({ error: "Too many messages. Please try again later." });
  }

  const db = load();
  db.contactSubmissions = db.contactSubmissions || [];
  db.contactSubmissions.push({
    id: `c-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    message: cleanMessage,
    createdAt: new Date().toISOString(),
  });
  save();

  const config = contactMailConfig();
  if (config) {
    try {
      await sendMail({
        ...config,
        subject: `[Briefly] Contact form: ${cleanName}`,
        text: `New message from the Briefly contact form.\n\nName: ${cleanName}\nEmail: ${cleanEmail}\n\n${cleanMessage}`,
      });
    } catch (err) {
      console.error("Contact notification email failed:", err);
    }
  }

  res.status(201).json({ ok: true });
});

export default router;
