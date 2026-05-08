/** @type {Array<{id:string,title:string,status:string,createdAt:string,updatedAt:string}>} */
let todos = [];

async function load() {
  const res = await fetch("/api/todos");
  todos = await res.json();
  render();
}

async function create(title) {
  const res = await fetch("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (res.ok) {
    const todo = await res.json();
    todos.push(todo);
    render();
  }
}

async function update(id, status) {
  const res = await fetch(`/api/todos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (res.ok) {
    const updated = await res.json();
    todos = todos.map((t) => (t.id === id ? updated : t));
    render();
  }
}

function render() {
  const pending = todos.filter((t) => t.status === "pending");
  const done = todos.filter((t) => t.status !== "pending");

  const pendingList = document.getElementById("pending-list");
  const doneList = document.getElementById("done-list");

  pendingList.innerHTML = pending.length
    ? pending.map(todoHTML).join("")
    : `<li class="empty">nothing pending</li>`;

  doneList.innerHTML = done.length ? done.map(todoHTML).join("") : "";

  // Attach events after render
  document.querySelectorAll(".todo-item").forEach((el) => {
    const id = el.dataset.id;
    const status = el.dataset.status;

    // Click label/check → toggle pending ↔ completed
    el.querySelector(".check").addEventListener("click", (e) => {
      e.stopPropagation();
      if (status === "pending") update(id, "completed");
      else if (status === "completed") update(id, "pending");
    });

    el.querySelector(".label").addEventListener("click", (e) => {
      e.stopPropagation();
      if (status === "pending") update(id, "completed");
      else if (status === "completed") update(id, "pending");
    });

    const cancelBtn = el.querySelector(".cancel-btn");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        update(id, "canceled");
      });
    }
  });
}

function todoHTML(todo) {
  const escaped = todo.title.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `
    <li class="todo-item ${todo.status}" data-id="${todo.id}" data-status="${todo.status}">
      <span class="check"></span>
      <span class="label">${escaped}</span>
      ${todo.status !== "canceled" ? `<button class="cancel-btn" title="cancel">×</button>` : ""}
    </li>
  `;
}

// Form submit
document.getElementById("add-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("new-todo");
  const val = input.value.trim();
  if (!val) return;
  input.value = "";
  await create(val);
});

load();
