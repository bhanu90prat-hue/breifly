import { Router } from "express";
import { load } from "../store.js";
import { requireAuth } from "./auth.js";

const router = Router();

router.get("/", requireAuth, (req, res) => {
  const db = load();
  const now = Date.now();
  const items = db.actionItems.filter((i) => i.ownerId === req.user.id);
  const myMeetings = db.meetings.filter((m) => m.ownerId === req.user.id);

  const total = items.length;
  const done = items.filter((i) => i.status === "done").length;
  const inProgress = items.filter((i) => i.status === "in_progress").length;
  const pending = items.filter((i) => i.status === "pending").length;
  const overdue = items.filter((i) => i.status !== "done" && i.deadline && new Date(i.deadline) < now);

  const upcoming = items
    .filter((i) => i.status !== "done" && i.deadline && new Date(i.deadline) >= now)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  const byAssignee = db.members.map((m) => {
    const theirs = items.filter((i) => i.assigneeId === m.id);
    const doneCount = theirs.filter((i) => i.status === "done").length;
    return {
      ...m,
      total: theirs.length,
      done: doneCount,
      completionRate: theirs.length ? Math.round((doneCount / theirs.length) * 100) : 0,
    };
  });

  const completionRate = total ? Math.round((done / total) * 100) : 0;

  const trend = [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
    const start = new Date(now - daysAgo * 86400000).setHours(0, 0, 0, 0);
    const end = start + 86400000;
    const completed = items.filter((i) => {
      const t = new Date(i.createdAt).getTime();
      return i.status === "done" && t >= start && t < end;
    }).length;
    return { label: new Date(start).toLocaleDateString("en-US", { weekday: "short" }), completed };
  });

  const recentMeetings = myMeetings
    .slice()
    .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt))
    .slice(0, 5);

  res.json({
    stats: { total, done, inProgress, pending, overdue: overdue.length, completionRate },
    upcoming,
    byAssignee,
    trend,
    recentMeetings,
  });
});

export default router;
