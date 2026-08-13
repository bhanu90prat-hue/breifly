import { Router } from "express";
import { load, save } from "../store.js";
import { requireAuth } from "./auth.js";

const router = Router();

router.get("/", (req, res) => {
  const db = load();
  res.json(db.integrations);
});

router.patch("/:id", requireAuth, (req, res) => {
  const db = load();
  const int = db.integrations.find((i) => i.id === req.params.id);
  if (!int) return res.status(404).json({ error: "Integration not found" });
  const { connected } = req.body ?? {};
  if (typeof connected === "boolean") int.connected = connected;
  save();
  res.json(int);
});

router.get("/status", (req, res) => {
  const db = load();
  const connected = db.integrations.filter((i) => i.connected);
  const byType = connected.reduce((acc, i) => {
    acc[i.type] = (acc[i.type] ?? 0) + 1;
    return acc;
  }, {});
  res.json({ connectedCount: connected.length, byType, connected });
});

export default router;
