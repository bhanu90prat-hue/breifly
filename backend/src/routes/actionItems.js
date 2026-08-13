import { Router } from "express";
import { load, save } from "../store.js";
import { requireAuth } from "./auth.js";

const router = Router();

function decorate(db) {
  const membersById = Object.fromEntries(db.members.map((m) => [m.id, m]));
  const meetingsById = Object.fromEntries(db.meetings.map((m) => [m.id, m]));
  return db.actionItems.map((item) => ({
    ...item,
    assignee: item.assigneeId ? membersById[item.assigneeId] ?? null : null,
    meeting: meetingsById[item.meetingId] ?? null,
    overdue: item.status !== "done" && item.deadline && new Date(item.deadline) < new Date(),
  }));
}

router.get("/", (req, res) => {
  const db = load();
  let items = decorate(db);
  const { status, assigneeId, meetingId } = req.query;
  if (status) items = items.filter((i) => i.status === status);
  if (assigneeId) items = items.filter((i) => i.assigneeId === assigneeId);
  if (meetingId) items = items.filter((i) => i.meetingId === meetingId);
  res.json(items);
});

router.patch("/:id", requireAuth, (req, res) => {
  const db = load();
  const item = db.actionItems.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Action item not found" });

  const allowed = ["title", "status", "assigneeId", "deadline", "priority"];
  for (const key of allowed) {
    if (key in (req.body ?? {})) item[key] = req.body[key];
  }
  save();
  res.json(item);
});

router.post("/", requireAuth, (req, res) => {
  const db = load();
  const { title, assigneeId = null, deadline = null, priority = "medium", meetingId = null } = req.body ?? {};
  if (!title) return res.status(400).json({ error: "title is required" });
  const item = {
    id: `ai-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title,
    assigneeId,
    deadline,
    priority,
    meetingId,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  db.actionItems.unshift(item);
  save();
  res.status(201).json(item);
});

router.delete("/:id", requireAuth, (req, res) => {
  const db = load();
  const idx = db.actionItems.findIndex((i) => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Action item not found" });
  db.actionItems.splice(idx, 1);
  save();
  res.json({ ok: true });
});

export default router;
