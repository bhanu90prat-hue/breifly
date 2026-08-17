const SESSION_KEY = "briefly-session";

function session() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("briefly:unauthorized"));
}

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json" };
  const s = session();
  if (s?.token) headers.Authorization = `Bearer ${s.token}`;

  const res = await fetch(`/api${path}`, { headers, ...options });

  if (res.status === 401) {
    clearSession();
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Session expired, please sign in again");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const api = {
  health: () => request("/health"),
  dashboard: () => request("/dashboard"),
  members: () => request("/members"),
  meetings: () => request("/meetings"),
  createMeeting: (payload) =>
    request("/meetings", { method: "POST", body: JSON.stringify(payload) }),
  processMeeting: (id) =>
    request(`/meetings/${id}/process`, { method: "POST" }),
  actionItems: (query = "") => request(`/action-items${query}`),
  createActionItem: (payload) =>
    request("/action-items", { method: "POST", body: JSON.stringify(payload) }),
  updateActionItem: (id, patch) =>
    request(`/action-items/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  deleteActionItem: (id) =>
    request(`/action-items/${id}`, { method: "DELETE" }),
  integrations: () => request("/integrations"),
  startIntegrationConnect: (id) =>
    request(`/integrations/${id}/connect`, { method: "POST" }),
  toggleIntegration: (id, connected) =>
    request(`/integrations/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ connected }),
    }),
  weeklySummary: () => request("/summary/weekly"),
  register: (payload) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  sendReminder: (actionItemId) =>
    request("/summary/reminders", {
      method: "POST",
      body: JSON.stringify({ actionItemId }),
    }),
  reminders: () => request("/summary/reminders"),
  contact: (payload) =>
    request("/contact", { method: "POST", body: JSON.stringify(payload) }),
};
