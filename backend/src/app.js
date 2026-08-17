import express from "express";
import cors from "cors";
import { load } from "./store.js";
import meetingsRouter from "./routes/meetings.js";
import actionItemsRouter from "./routes/actionItems.js";
import dashboardRouter from "./routes/dashboard.js";
import integrationsRouter from "./routes/integrations.js";
import summaryRouter from "./routes/summary.js";
import authRouter from "./routes/auth.js";
import contactRouter from "./routes/contact.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.get("/api/health", (req, res) => {
    const db = load();
    res.json({
      ok: true,
      service: "briefly-api",
      meetings: db.meetings.length,
      actionItems: db.actionItems.length,
    });
  });

  app.use("/api/dashboard", dashboardRouter);
  app.use("/api/meetings", meetingsRouter);
  app.use("/api/action-items", actionItemsRouter);
  app.use("/api/integrations", integrationsRouter);
  app.use("/api/summary", summaryRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/contact", contactRouter);

  app.use("/api/members", (req, res) => {
    res.json(load().members);
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
