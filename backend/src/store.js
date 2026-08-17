import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isVercel = Boolean(process.env.VERCEL);
const DATA_DIR = isVercel ? "/tmp" : path.join(__dirname, "..", "data");
export const DB_PATH = path.join(DATA_DIR, "db.json");

let cache = null;

export function emptyDb() {
  return {
    teams: [],
    members: [],
    meetings: [],
    actionItems: [],
    integrations: [],
    reminders: [],
    connections: [],
    oauthStates: [],
  };
}

export function load() {
  if (!fs.existsSync(DB_PATH)) {
    cache = emptyDb();
    persist();
  }
  if (!cache) {
    cache = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  }
  return cache;
}

export function save() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(cache, null, 2));
}

export function reset() {
  cache = emptyDb();
  persist();
}

export function persist() {
  save();
}
