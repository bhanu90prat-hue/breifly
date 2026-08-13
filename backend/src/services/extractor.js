import { load } from "../store.js";

export const SAMPLE_TRANSCRIPTS = {
  "meet-4": `Ava: The Notion sync is timing out again, that's blocking our export feature.
Marcus: OK, let's get a quick fix shipped this week. Ava, can you own that?
Ava: Sure, I'll handle it by Friday.
Marcus: Also, I need to pull together the customer feedback summary for the exec review on Thursday.
Sofia: I can help with formatting that if you want.
Marcus: Great. And let's not forget we still owe the team an update on the new pricing rollout.
Dmitri: I can draft that and share in Slack tomorrow.
Marcus: Perfect. Everyone, please update the Jira board today.`,

  "meet-5": `Marcus: Kicking off the quarterly planning session.
Sofia: We need a design sprint to revisit the notification center.
Ava: There's a memory leak in the sync worker, Dmitri will investigate.
Dmitri: Yes, I'll dig in and report back by end of week.
Ava: Also, let's schedule a security review before the next release.
Marcus: Agreed, I'll book that with the security team.`,
};

export const DEFAULT_TRANSCRIPT =
  SAMPLE_TRANSCRIPTS["meet-4"];

const MEMBER_NAMES = ["Ava", "Marcus", "Sofia", "Dmitri"];

const DATE_PATTERNS = [
  { re: /by\s+(?:end\s+of\s+)?(this\s+)?friday/i, delta: daysUntil(5) },
  { re: /(?:by|due)\s+tomorrow/i, delta: 1 },
  { re: /(?:by|due)\s+(?:end\s+of\s+)?(this\s+)?week/i, delta: daysUntil(0) },
  { re: /(?:by|due)\s+(?:next\s+)?thursday/i, delta: daysUntil(4) },
];

function daysUntil(weekday) {
  const d = new Date();
  const target = (weekday + 7 - 1) % 7;
  const diff = (target - d.getDay() + 7) % 7;
  return diff === 0 ? 7 : diff;
}

function parseDeadline(text) {
  for (const { re, delta } of DATE_PATTERNS) {
    if (re.test(text)) {
      const d = new Date();
      d.setDate(d.getDate() + delta);
      d.setHours(17, 0, 0, 0);
      return d.toISOString();
    }
  }
  return null;
}

function detectAssignee(text) {
  for (const name of MEMBER_NAMES) {
    if (text.includes(name)) return name;
  }
  return null;
}

function priorityFor(text) {
  const low = /(?:just\s+format|formatting|draft(?:ing)?\s+the)/i;
  const high = /(?:blocking|quick fix|security|leak|critical|ship)/i;
  if (high.test(text)) return "high";
  if (low.test(text)) return "low";
  return "medium";
}

export function extractActionItems(transcript, meetingId) {
  const db = load();
  const membersByName = Object.fromEntries(
    db.members.map((m) => [m.name.split(" ")[0], m]),
  );

  const lines = transcript
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const sentences = [];
  for (const line of lines) {
    const m = line.match(/^([A-Z][a-z]+):\s*(.*)$/);
    const speaker = m ? m[1] : null;
    const content = m ? m[2] : line;
    for (const part of content.split(/(?<=[.!?])\s+/)) {
      const text = part.replace(/[.?!]+\s*$/, "").trim();
      if (text) sentences.push({ text, speaker });
    }
  }

  const VAGUE =
    /^((?:[A-Z][a-z]+,\s*)?(?:ok(?:ay)?,?|great,?|perfect\.?|yeah,?|alright,?|sure,?|good,?)?\s*)?(?:(?:can you|can we|could you|you can|do you|i can)\s+.*?(own that|handle it|take care of that|look into that)|i'll\s+handle it|(?:i\s+can\s+)?help with\s+.*?(?:if you want|that))\s*$/i;
  const items = [];

  for (const { text: sentence, speaker } of sentences) {
    if (!/\b(i'll|ill|i will|i can|i'll|you|let's|lets|we need|we should|please|i need to|we owe|need to|will)\b/i.test(sentence)) {
      continue;
    }

    if (VAGUE.test(sentence)) continue;

    const assigneeName = detectAssignee(sentence) ?? speaker;
    const assigneeId = assigneeName ? membersByName[assigneeName]?.id ?? null : null;

    const clean = sentence
      .replace(/^(and\s+)?(also,?\s+)?(let's\s+not\s+forget\s+)?(ok(?:ay)?,?|great,?|perfect\.?|yeah,?|alright,?|sure,?|good,?)?\s*/i, "")
      .replace(/\b(?:we\s+)?still\s+owe\s+the\s+team\s+an\s+update\b/i, "give the team an update")
      .replace(/^(also,?\s+)?(i'll|i will|i can|i'll|let's|lets|we need|we should|please|everyone,?|you can|you should|we owe|we still owe|i need to)\s*/i, "")
      .replace(/^.*?,\s*(i'll|let's|we|please|we need|i need to)\s+/i, (m, g) => g + " ")
      .replace(/,\s*(?:if you want|okay?|please|i think|i guess)\s*$/i, "")
      .replace(/\b(by|due|tomorrow|friday|thursday|monday|tuesday|wednesday|saturday|sunday|this week|next week|end of week|end of this week|end of the week|today)\b.*$/i, "")
      .replace(/\b(on|for|to|the)\s*$/i, "")
      .replace(/^please\s+/i, "")
      .replace(/^to\s+/i, "")
      .replace(/[,:;]+\s*$/i, "")
      .replace(/^[,:;\s]+/, "")
      .trim();

    if (clean.length < 10) continue;

    const deadline = parseDeadline(sentence);

    items.push({
      meetingId,
      title: clean[0].toUpperCase() + clean.slice(1),
      assigneeId,
      deadline,
      status: "pending",
      priority: priorityFor(sentence),
      createdAt: new Date().toISOString(),
      sourceLine: sentence,
    });
  }

  return items;
}

export function summarize(transcript, items) {
  const lines = transcript
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const topics = [];
  for (const line of lines) {
    const content = line.replace(/^[A-Z][a-z]+:\s*/, "");
    if (content.length > 40) {
      topics.push(content);
    }
  }

  const summary = topics.slice(0, 3).join(" | ");
  return summary || `Processed ${items.length} action items from the meeting.`;
}
