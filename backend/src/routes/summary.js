import { Router } from "express";
import { load, save } from "../store.js";
import { requireAuth } from "./auth.js";

const router = Router();

router.get("/weekly", (req, res) => {
  const db = load();
  const items = db.actionItems;
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000);

  const completed = items.filter((i) => i.status === "done" && new Date(i.createdAt) >= weekAgo);
  const created = items.filter((i) => new Date(i.createdAt) >= weekAgo);
  const overdue = items.filter((i) => i.status !== "done" && i.deadline && new Date(i.deadline) < now);

  const completionRate = created.length ? Math.round((completed.length / created.length) * 100) : 0;

  const topPerformers = db.members
    .map((m) => {
      const theirs = items.filter((i) => i.assigneeId === m.id);
      const theirDone = theirs.filter((i) => i.status === "done").length;
      return { ...m, total: theirs.length, done: theirDone, rate: theirs.length ? Math.round((theirDone / theirs.length) * 100) : 0 };
    })
    .sort((a, b) => b.rate - a.rate);

  const meetingsThisWeek = db.meetings.filter((m) => new Date(m.startedAt) >= weekAgo).length;

  res.json({
    weekLabel: "This week",
    meetingsThisWeek,
    itemsCreated: created.length,
    itemsCompleted: completed.length,
    completionRate,
    overdueCount: overdue.length,
    topPerformers,
    headline: `Team completed ${completionRate}% of action items this week`,
  });
});

router.post("/reminders", requireAuth, (req, res) => {
  const db = load();
  const { actionItemId, channel = "slack" } = req.body ?? {};
  const item = db.actionItems.find((i) => i.id === actionItemId);
  if (!item) return res.status(404).json({ error: "Action item not found" });

  const reminder = {
    id: `rem-${Date.now()}`,
    actionItemId,
    channel,
    sentAt: new Date().toISOString(),
    recipientId: item.assigneeId,
  };
  db.reminders.push(reminder);
  save();
  res.status(201).json({
    ...reminder,
    message: `Reminder sent via ${channel} for "${item.title}"${
      item.assigneeId ? " to " + (db.members.find((m) => m.id === item.assigneeId)?.name ?? "assignee") : ""
    }`,
  });
});

router.get("/reminders", (req, res) => {
  const db = load();
  res.json(db.reminders.map((r) => ({
    ...r,
    item: db.actionItems.find((i) => i.id === r.actionItemId) ?? null,
    recipient: db.members.find((m) => m.id === r.recipientId) ?? null,
  })));
});

export default router;
