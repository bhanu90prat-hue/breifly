import crypto from "node:crypto";
import { Router } from "express";
import { load, save } from "../store.js";

const router = Router();

function initialsOf(name) {
  return (
    (name || "")
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "ME"
  );
}

function secret(db) {
  if (!db.authSecret) {
    db.authSecret = crypto.randomBytes(32).toString("hex");
    save();
  }
  return db.authSecret;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password, stored) {
  const [, salt, hash] = String(stored).split("$");
  const candidate = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

function signToken(db, user) {
  const payload = Buffer.from(JSON.stringify({ sub: user.id, iat: Date.now() })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret(db)).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function requireAuth(req, res, next) {
  const db = load();
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Authentication required" });

  const [payload, sig] = token.split(".");
  if (!payload || !sig) return res.status(401).json({ error: "Invalid token" });

  const expected = crypto.createHmac("sha256", secret(db)).update(payload).digest("base64url");
  let a;
  let b;
  try {
    a = Buffer.from(sig, "base64url");
    b = Buffer.from(expected, "base64url");
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Invalid token" });
  }

  let sub;
  try {
    sub = JSON.parse(Buffer.from(payload, "base64url").toString()).sub;
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
  const user = db.members.find((m) => m.id === sub);
  if (!user) return res.status(401).json({ error: "Invalid token" });

  req.user = user;
  next();
}

router.post("/register", (req, res) => {
  const db = load();
  const { name, email, password } = req.body ?? {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "name, email and password are required" });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  const normalized = String(email).trim().toLowerCase();
  const user = db.members.find((m) => String(m.email).toLowerCase() === normalized);
  const hasAccount = db.accounts?.some((a) => a.memberId === user?.id);

  if (user && hasAccount) {
    return res.status(409).json({ error: "An account already exists for this email" });
  }

  if (!user) {
    db.members.push({
      id: `m-${Date.now()}`,
      name: String(name).trim(),
      email: String(email).trim(),
      role: "Member",
      initials: initialsOf(name),
    });
  }
  const member = db.members.find((m) => String(m.email).toLowerCase() === normalized);

  db.accounts = db.accounts || [];
  db.accounts.push({ memberId: member.id, passwordHash: hashPassword(password) });
  save();

  res.status(201).json({ token: signToken(db, member), user: member });
});

router.post("/login", (req, res) => {
  const db = load();
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: "email and password are required" });
  }

  const normalized = String(email).trim().toLowerCase();
  const user = db.members.find((m) => String(m.email).toLowerCase() === normalized);
  const account = db.accounts?.find((a) => a.memberId === user?.id);
  if (!user || !account) {
    return res.status(401).json({ error: "No account registered for this email" });
  }
  if (!verifyPassword(String(password), account.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  res.json({ token: signToken(db, user), user });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
