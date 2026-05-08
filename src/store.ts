import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import type { AgentTodo, UserTodo } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");
const AGENT_FILE = path.join(DATA_DIR, "agent-todos.json");
const USER_FILE = path.join(DATA_DIR, "user-todos.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function atomicWrite(file: string, data: unknown) {
  ensureDataDir();
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, file);
}

function readJson<T>(file: string): T[] {
  ensureDataDir();
  if (!fs.existsSync(file)) return [];
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T[];
  } catch {
    return [];
  }
}

// Serialise writes per-file to prevent interleaving
const locks: Record<string, Promise<void>> = {};

function withLock(key: string, fn: () => void): Promise<void> {
  const prev = locks[key] ?? Promise.resolve();
  const next = prev.then(fn);
  locks[key] = next.catch(() => {});
  return next;
}

export function loadAgentTodos(): AgentTodo[] {
  return readJson<AgentTodo>(AGENT_FILE);
}

export function saveAgentTodos(todos: AgentTodo[]): Promise<void> {
  return withLock(AGENT_FILE, () => atomicWrite(AGENT_FILE, todos));
}

export function loadUserTodos(): UserTodo[] {
  return readJson<UserTodo>(USER_FILE);
}

export function saveUserTodos(todos: UserTodo[]): Promise<void> {
  return withLock(USER_FILE, () => atomicWrite(USER_FILE, todos));
}
