# Briefly

AI-powered meeting action item tracker. Records meetings, extracts action items (who / what / deadline), pushes tasks to your tools, and tracks completion so follow-through stops slipping.

## Features

- **Dashboard** — completion rate, weekly trend, team member completion bars, upcoming deadlines, recent meetings
- **Action Items** — filterable table with status updates, assignees, deadlines, priorities, and manual creation
- **Meetings** — record a meeting with a pasted transcript, run "AI extraction" (mock engine) that pulls out who / what / when and pushes items to connected task tools
- **Integrations** — connect / disconnect task tools (Asana, Jira, Notion, Trello) and meeting platforms (Meet, Zoom, Slack, Teams)
- **Manager weekly summary** — "Team completed X% of action items this week" headline with top performers
- **Reminders API** — mock reminder dispatch via Slack/email channel

## Tech Stack

| Layer    | Stack                     |
|----------|---------------------------|
| Frontend | Vite + React 18 (plain CSS) |
| Backend  | Node.js + Express          |
| Storage  | JSON file (backend/data/db.json), seeded with demo data |

## Getting Started

```bash
# From the repo root
./start.sh
```

The frontend runs on http://localhost:5173 and proxies `/api/*` to the backend on http://localhost:3001.

Or run the two services separately:

```bash
# Terminal 1
cd backend && npm install && npm run seed && npm start

# Terminal 2
cd frontend && npm install && npm run dev
```

## Project Structure

```
backend/
  src/
    index.js              # Express app + routes
    store.js              # JSON file persistence
    seed.js               # Demo data (members, meetings, action items)
    routes/               # meetings, action-items, dashboard, integrations, summary
    services/extractor.js # Mock AI extraction (who/what/when) + summary
frontend/
  src/
    api/client.js         # fetch wrapper for /api
    components/           # Layout, charts, badges, weekly summary
    pages/                # Dashboard, Action Items, Meetings, Integrations
  vite.config.js          # dev proxy /api -> localhost:3001, allowedHosts
```

## API Overview

| Method | Endpoint                     | Description                              |
|--------|------------------------------|------------------------------------------|
| GET    | /api/health                  | Health check                             |
| GET    | /api/dashboard               | Stats, trend, team completion            |
| GET    | /api/meetings                | List meetings                            |
| POST   | /api/meetings                | Create meeting                           |
| POST   | /api/meetings/:id/process    | Extract action items from transcript     |
| GET    | /api/action-items            | List action items (filters via query)    |
| POST   | /api/action-items            | Create action item                       |
| PATCH  | /api/action-items/:id        | Update status / assignee / deadline      |
| DELETE | /api/action-items/:id        | Delete action item                       |
| GET    | /api/integrations            | List integrations                        |
| PATCH  | /api/integrations/:id        | Connect / disconnect                     |
| GET    | /api/summary/weekly          | Manager weekly summary                   |
| POST   | /api/summary/reminders       | Send a reminder for an action item       |

## AI Extraction (Mock)

The extractor is a rule-based engine that parses transcript lines for commitments ("I'll", "we need", "please") and derives:

- **Who** — explicit name mentioned or the speaker
- **What** — cleaned action phrase
- **Deadline** — "by Friday", "tomorrow", "end of week", etc.

It also strips conversational filler, filters vague statements ("can you own that?"), assigns a priority, and simulates pushing items to connected task tools.

> Note: No external LLM credentials are used or required. Swapping in a real LLM (e.g. via `USER_LLM_API_KEY`) is a drop-in replacement for `extractActionItems` / `summarize`.

## Notes

- Runtime data lives in `backend/data/db.json` (git-ignored). Run `npm run seed` inside `backend/` to reset demo data.
- The `weekly` summary headline in `backend/src/routes/summary.js` matches the product pitch: *"Team completed 73% of action items this week"*.
