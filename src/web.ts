import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import { loadUserTodos, saveUserTodos } from "./store.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 4599;

app.use(express.json());
app.use(express.static(path.join(__dirname, "../src/public")));

app.get("/api/todos", (_req, res) => {
  res.json(loadUserTodos());
});

app.post("/api/todos", async (req, res) => {
  const { title } = req.body as { title?: string };
  if (!title?.trim()) {
    res.status(400).json({ error: "title is required" });
    return;
  }
  const todos = loadUserTodos();
  const now = new Date().toISOString();
  const todo = {
    id: uuidv4(),
    title: title.trim(),
    status: "pending" as const,
    createdAt: now,
    updatedAt: now,
  };
  todos.push(todo);
  await saveUserTodos(todos);
  res.status(201).json(todo);
});

app.patch("/api/todos/:id", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body as { status?: string };
  const valid = ["pending", "completed", "canceled"];
  if (!status || !valid.includes(status)) {
    res.status(400).json({ error: "status must be pending | completed | canceled" });
    return;
  }
  const todos = loadUserTodos();
  const idx = todos.findIndex((t) => t.id === id);
  if (idx === -1) {
    res.status(404).json({ error: "not found" });
    return;
  }
  todos[idx] = { ...todos[idx], status: status as "pending" | "completed" | "canceled", updatedAt: new Date().toISOString() };
  await saveUserTodos(todos);
  res.json(todos[idx]);
});

app.delete("/api/todos/:id", async (req, res) => {
  const { id } = req.params;
  const todos = loadUserTodos();
  const filtered = todos.filter((t) => t.id !== id);
  if (filtered.length === todos.length) {
    res.status(404).json({ error: "not found" });
    return;
  }
  await saveUserTodos(filtered);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Zen UI → http://localhost:${PORT}`);
});
