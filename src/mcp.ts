import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import {
  loadAgentTodos,
  saveAgentTodos,
  loadUserTodos,
  saveUserTodos,
} from "./store.js";

const server = new McpServer({
  name: "local-todo",
  version: "1.0.0",
});

// todo_create
server.tool(
  "todo_create",
  "Create a new agent todo for a project/issue",
  {
    projectId: z.string().describe("Project identifier"),
    issueId: z.string().describe("Issue identifier"),
    title: z.string().describe("Short title for the todo"),
    notes: z.string().optional().describe("Optional notes or details"),
  },
  async ({ projectId, issueId, title, notes }) => {
    const todos = loadAgentTodos();
    const now = new Date().toISOString();
    const todo = {
      id: uuidv4(),
      projectId,
      issueId,
      title,
      notes,
      status: "pending" as const,
      createdAt: now,
      updatedAt: now,
    };
    todos.push(todo);
    await saveAgentTodos(todos);
    return {
      content: [{ type: "text", text: JSON.stringify(todo, null, 2) }],
    };
  }
);

// todo_list
server.tool(
  "todo_list",
  "List agent todos for a project, optionally filtered by issueId or status",
  {
    projectId: z.string().describe("Project identifier (required)"),
    issueId: z.string().optional().describe("Filter by issue ID"),
    status: z
      .enum(["pending", "completed", "canceled"])
      .optional()
      .describe("Filter by status"),
  },
  async ({ projectId, issueId, status }) => {
    let todos = loadAgentTodos().filter((t) => t.projectId === projectId);
    if (issueId) todos = todos.filter((t) => t.issueId === issueId);
    if (status) todos = todos.filter((t) => t.status === status);
    return {
      content: [{ type: "text", text: JSON.stringify(todos, null, 2) }],
    };
  }
);

// todo_get
server.tool(
  "todo_get",
  "Get a single agent todo by ID",
  {
    id: z.string().describe("Todo ID"),
  },
  async ({ id }) => {
    const todo = loadAgentTodos().find((t) => t.id === id);
    if (!todo) {
      return {
        content: [{ type: "text", text: `Todo ${id} not found` }],
        isError: true,
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(todo, null, 2) }],
    };
  }
);

// todo_update
server.tool(
  "todo_update",
  "Update the status of an agent todo",
  {
    id: z.string().describe("Todo ID"),
    status: z
      .enum(["completed", "canceled"])
      .describe("New status for the todo"),
  },
  async ({ id, status }) => {
    const todos = loadAgentTodos();
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) {
      return {
        content: [{ type: "text", text: `Todo ${id} not found` }],
        isError: true,
      };
    }
    todos[idx] = { ...todos[idx], status, updatedAt: new Date().toISOString() };
    await saveAgentTodos(todos);
    return {
      content: [{ type: "text", text: JSON.stringify(todos[idx], null, 2) }],
    };
  }
);

// user_todo_list
server.tool(
  "user_todo_list",
  "List personal zen todos, optionally filtered by status",
  {
    status: z
      .enum(["pending", "completed", "canceled"])
      .optional()
      .describe("Filter by status"),
  },
  async ({ status }) => {
    let todos = loadUserTodos();
    if (status) todos = todos.filter((t) => t.status === status);
    return {
      content: [{ type: "text", text: JSON.stringify(todos, null, 2) }],
    };
  }
);

// user_todo_create
server.tool(
  "user_todo_create",
  "Create a new personal zen todo",
  {
    title: z.string().describe("Short title for the todo"),
  },
  async ({ title }) => {
    const todos = loadUserTodos();
    const now = new Date().toISOString();
    const todo = {
      id: uuidv4(),
      title,
      status: "pending" as const,
      createdAt: now,
      updatedAt: now,
    };
    todos.push(todo);
    await saveUserTodos(todos);
    return {
      content: [{ type: "text", text: JSON.stringify(todo, null, 2) }],
    };
  }
);

// user_todo_update
server.tool(
  "user_todo_update",
  "Update the status of a personal zen todo",
  {
    id: z.string().describe("Todo ID"),
    status: z
      .enum(["pending", "completed", "canceled"])
      .describe("New status"),
  },
  async ({ id, status }) => {
    const todos = loadUserTodos();
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) {
      return {
        content: [{ type: "text", text: `Todo ${id} not found` }],
        isError: true,
      };
    }
    todos[idx] = { ...todos[idx], status, updatedAt: new Date().toISOString() };
    await saveUserTodos(todos);
    return {
      content: [{ type: "text", text: JSON.stringify(todos[idx], null, 2) }],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
