import { reset, load, save } from "./store.js";

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(14, 0, 0, 0);
  return d.toISOString();
}

function daysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(14, 0, 0, 0);
  return d.toISOString();
}

const STATUS = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  DONE: "done",
  OVERDUE: "overdue",
};

export function seed() {
  const db = load();
  const now = new Date();

  const team = { id: "t-1", name: "Product Team", memberCount: 4 };
  const members = [
    { id: "m-1", name: "Ava Chen", email: "ava@acme.io", role: "Engineering Lead", initials: "AC" },
    { id: "m-2", name: "Marcus Rivera", email: "marcus@acme.io", role: "Product Manager", initials: "MR" },
    { id: "m-3", name: "Sofia Patel", email: "sofia@acme.io", role: "Design Lead", initials: "SP" },
    { id: "m-4", name: "Dmitri Volkov", email: "dmitri@acme.io", role: "Data Engineer", initials: "DV" },
  ];

  const meetings = [
    {
      id: "meet-1",
      ownerId: "m-1",
      title: "Sprint Planning — Sprint 14",
      source: "Google Meet",
      startedAt: daysAgo(6),
      durationMin: 45,
      status: "processed",
      attendeeIds: ["m-1", "m-2", "m-3", "m-4"],
      pushedTo: ["Asana", "Jira"],
      summary:
        "Agreed on scope for Sprint 14. Prioritized onboarding revamp and API pagination. Flagged risk around the Notion sync.",
    },
    {
      id: "meet-2",
      ownerId: "m-1",
      title: "Design Review — Onboarding Flow",
      source: "Zoom",
      startedAt: daysAgo(4),
      durationMin: 30,
      status: "processed",
      attendeeIds: ["m-2", "m-3"],
      pushedTo: ["Jira"],
      summary:
        "Reviewed the new onboarding flow mockups. Feedback: reduce steps from 5 to 3, clarify permissions screen.",
    },
    {
      id: "meet-3",
      ownerId: "m-1",
      title: "API Performance Retro",
      source: "Google Meet",
      startedAt: daysAgo(2),
      durationMin: 40,
      status: "processed",
      attendeeIds: ["m-1", "m-4"],
      pushedTo: ["Asana"],
      summary:
        "Investigated slow /meetings endpoint. Root cause: N+1 queries. Plan to batch-fetch attendees.",
    },
    {
      id: "meet-4",
      ownerId: "m-1",
      title: "Weekly Product Sync",
      source: "Slack Huddles",
      startedAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
      durationMin: 25,
      status: "processing",
      attendeeIds: ["m-1", "m-2", "m-3", "m-4"],
      summary: "",
      transcript: `Ava: The Notion sync is timing out again, that's blocking our export feature.
Marcus: OK, let's get a quick fix shipped this week. Ava, can you own that?
Ava: Sure, I'll handle it by Friday.
Marcus: Also, I need to pull together the customer feedback summary for the exec review on Thursday.
Sofia: I can help with formatting that if you want.
Marcus: Great. And let's not forget we still owe the team an update on the new pricing rollout.
Dmitri: I can draft that and share in Slack tomorrow.
Marcus: Perfect. Everyone, please update the Jira board today.`,
    },
  ];

  const actionItems = [
    {
      id: "ai-1",
      ownerId: "m-1",
      meetingId: "meet-1",
      title: "Reduce onboarding to 3 steps",
      assigneeId: "m-3",
      deadline: daysFromNow(5),
      status: STATUS.IN_PROGRESS,
      priority: "high",
      syncedTo: "Asana",
      createdAt: daysAgo(6),
    },
    {
      id: "ai-2",
      ownerId: "m-1",
      meetingId: "meet-1",
      title: "Draft API pagination spec",
      assigneeId: "m-4",
      deadline: daysFromNow(8),
      status: STATUS.PENDING,
      priority: "medium",
      syncedTo: "Jira",
      createdAt: daysAgo(6),
    },
    {
      id: "ai-3",
      ownerId: "m-1",
      meetingId: "meet-1",
      title: "Update sprint board in Jira",
      assigneeId: "m-2",
      deadline: daysAgo(1),
      status: STATUS.OVERDUE,
      priority: "medium",
      syncedTo: "Asana",
      createdAt: daysAgo(6),
    },
    {
      id: "ai-4",
      ownerId: "m-1",
      meetingId: "meet-2",
      title: "Rework permissions screen mockup",
      assigneeId: "m-3",
      deadline: daysAgo(2),
      status: STATUS.DONE,
      priority: "high",
      syncedTo: "Jira",
      createdAt: daysAgo(4),
    },
    {
      id: "ai-5",
      ownerId: "m-1",
      meetingId: "meet-2",
      title: "Book user testing sessions",
      assigneeId: "m-2",
      deadline: daysFromNow(3),
      status: STATUS.DONE,
      priority: "low",
      syncedTo: null,
      createdAt: daysAgo(4),
    },
    {
      id: "ai-6",
      ownerId: "m-1",
      meetingId: "meet-3",
      title: "Batch-fetch attendees to fix N+1",
      assigneeId: "m-1",
      deadline: daysFromNow(2),
      status: STATUS.IN_PROGRESS,
      priority: "high",
      syncedTo: "Asana",
      createdAt: daysAgo(2),
    },
    {
      id: "ai-7",
      ownerId: "m-1",
      meetingId: "meet-3",
      title: "Add index on meetings.started_at",
      assigneeId: "m-4",
      deadline: daysFromNow(7),
      status: STATUS.DONE,
      priority: "medium",
      syncedTo: null,
      createdAt: daysAgo(2),
    },
    {
      id: "ai-8",
      ownerId: "m-1",
      meetingId: "meet-4",
      title: "Ship quick-fix for Notion sync timeouts",
      assigneeId: "m-1",
      deadline: daysFromNow(4),
      status: STATUS.PENDING,
      priority: "high",
      syncedTo: null,
      createdAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
    },
    {
      id: "ai-9",
      ownerId: "m-1",
      meetingId: "meet-4",
      title: "Prepare customer feedback summary",
      assigneeId: "m-2",
      deadline: daysFromNow(2),
      status: STATUS.PENDING,
      priority: "medium",
      syncedTo: null,
      createdAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
    },
  ];

  const integrationCatalog = [
    { id: "int-1", name: "Asana", icon: "A", type: "task", scopes: ["tasks:write", "projects:read"] },
    { id: "int-2", name: "Jira", icon: "J", type: "task", scopes: ["issues:write", "board:read"] },
    { id: "int-3", name: "Notion", icon: "N", type: "task", scopes: ["page:write", "database:read"] },
    { id: "int-4", name: "Trello", icon: "T", type: "task", scopes: ["cards:write", "boards:read"] },
    { id: "int-5", name: "Google Meet", icon: "G", type: "meeting", scopes: ["meetings:read", "recording:read"] },
    { id: "int-6", name: "Zoom", icon: "Z", type: "meeting", scopes: ["meeting:write", "recording:read"] },
    { id: "int-7", name: "Slack", icon: "S", type: "channel", scopes: ["chat:write", "channel:read"] },
    { id: "int-8", name: "Microsoft Teams", icon: "M", type: "meeting", scopes: ["meeting:write", "channel:read"] },
  ];

  function conn(intId, scopes) {
    return {
      id: `conn-${intId}`,
      ownerId: "m-1",
      integrationId: intId,
      connected: true,
      accountEmail: "ava@acme.io",
      scopes,
      tokenExpiresAt: daysFromNow(2),
      connectedAt: daysAgo(10),
      lastSyncedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
    };
  }

  const connections = [
    conn("int-1", ["tasks:write", "projects:read"]),
    conn("int-2", ["issues:write", "board:read"]),
    conn("int-5", ["meetings:read", "recording:read"]),
    conn("int-6", ["meeting:write", "recording:read"]),
    conn("int-7", ["chat:write", "channel:read"]),
  ];

  const reminders = [
    { id: "rem-1", ownerId: "m-1", recipientId: "m-2", actionItemId: "ai-3", sentAt: daysAgo(1), channel: "slack" },
  ];

  Object.assign(db, {
    teams: [team],
    members,
    meetings,
    actionItems,
    integrations: integrationCatalog,
    reminders,
    connections,
    oauthStates: [],
    createdAt: now.toISOString(),
  });

  save();
  console.log("Seed complete: 4 members, 4 meetings, 9 action items, 8 integration catalog, 5 connections");
}

seed();
