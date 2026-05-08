# local-todo

A local todo system with two surfaces:

- **MCP server** — agents (Claude Code, Cursor, Windsurf, etc.) can create and manage todos scoped by project and issue
- **Zen UI** — a minimal dark-mode web app for your personal todo list at `http://localhost:4599`

Everything runs locally. No cloud, no auth, no tracking. Data lives in JSON files on your machine.

---

## Setup

**Requirements:** Node.js 18+

```bash
git clone https://github.com/nimit2801/local-todo.git
cd local-todo
npm install
npm run build
```

---

## Zen UI (personal todos)

```bash
npm run zen
```

Open **http://localhost:4599** in your browser.

- Type a todo and press Enter to add
- Click the circle to mark complete
- Hover and click × to cancel
- Completed todos collapse under "done"

Or double-click the **`Todo.command`** file on your Desktop (macOS) to start the server and open the browser in one click.

> First time on macOS: right-click → Open → Open to allow the script.

---

## MCP server (agent todos)

The MCP server runs over stdio. Connect it to any agent harness:

### Claude Code

Add to `~/.claude.json`:

```json
{
  "mcpServers": {
    "local-todo": {
      "command": "node",
      "args": ["/absolute/path/to/local-todo/dist/mcp.js"]
    }
  }
}
```

### Cursor

Add to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (per project):

```json
{
  "mcpServers": {
    "local-todo": {
      "command": "node",
      "args": ["/absolute/path/to/local-todo/dist/mcp.js"]
    }
  }
}
```

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "local-todo": {
      "command": "node",
      "args": ["/absolute/path/to/local-todo/dist/mcp.js"]
    }
  }
}
```

Restart the harness after adding the config.

---

## MCP tools

### Agent todos (project-scoped)

| Tool | Required | Optional | Description |
|---|---|---|---|
| `todo_create` | `projectId`, `issueId`, `title` | `notes` | Create a new todo |
| `todo_list` | `projectId` | `issueId`, `status` | List todos for a project |
| `todo_get` | `id` | — | Get a single todo |
| `todo_update` | `id`, `status` | — | Set `completed` or `canceled` |

### Personal todos (zen list)

| Tool | Required | Optional | Description |
|---|---|---|---|
| `user_todo_list` | — | `status` | List personal todos |
| `user_todo_create` | `title` | — | Add a personal todo |
| `user_todo_update` | `id`, `status` | — | Set `pending`, `completed`, or `canceled` |

---

## Data

```
data/
├── agent-todos.json   # project/issue-scoped todos (MCP)
└── user-todos.json    # personal zen todos (UI + MCP)
```

The two lists are completely separate. Agent tools never touch `user-todos.json` and the zen UI never shows agent todos.

Data files are excluded from git (`.gitignore`) — your todos stay on your machine.

---

## Scripts

| Command | Description |
|---|---|
| `npm run build` | Compile TypeScript |
| `npm run zen` | Start zen UI at localhost:4599 |
| `npm run mcp` | Start MCP stdio server |
| `npm run dev` | Start zen UI + watch TypeScript |

---

## Moving to another machine

```bash
git clone https://github.com/nimit2801/local-todo.git
cd local-todo
npm install && npm run build
```

Then add the MCP config to your harness and update the path to match the new machine.

Your `data/` folder is local-only — copy it manually if you want to migrate existing todos:

```bash
# on old machine
scp -r ~/Desktop/local-todo/data user@newmachine:~/Desktop/local-todo/
```
