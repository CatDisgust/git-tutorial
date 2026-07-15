const STORAGE_KEY = "qingdan-todos";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const countLabel = document.getElementById("count-label");
const clearBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");

let todos = loadTodos();
let filter = "all";

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function activeCount() {
  return todos.filter((t) => !t.done).length;
}

function completedCount() {
  return todos.filter((t) => t.done).length;
}

function filteredTodos() {
  if (filter === "active") return todos.filter((t) => !t.done);
  if (filter === "completed") return todos.filter((t) => t.done);
  return todos;
}

function updateMeta() {
  const n = activeCount();
  countLabel.textContent = n === 0 ? "没有待办" : `${n} 项待办`;
  clearBtn.hidden = completedCount() === 0;
}

function render() {
  const items = filteredTodos();
  list.innerHTML = "";

  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent =
      filter === "completed"
        ? "还没有已完成的事项"
        : filter === "active"
          ? "做得不错，全部完成了"
          : "还没有事项，在上方添加吧";
    list.appendChild(empty);
    updateMeta();
    return;
  }

  for (const todo of items) {
    list.appendChild(createTodoElement(todo));
  }

  updateMeta();
}

function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = `todo-item${todo.done ? " is-done" : ""}`;
  li.dataset.id = todo.id;

  const check = document.createElement("input");
  check.type = "checkbox";
  check.className = "todo-check";
  check.checked = todo.done;
  check.setAttribute("aria-label", "标记完成");
  check.addEventListener("change", () => toggleTodo(todo.id));

  const text = document.createElement("span");
  text.className = "todo-text";
  text.textContent = todo.text;
  text.title = "双击编辑";
  text.addEventListener("dblclick", () => startEdit(li, todo));

  const del = document.createElement("button");
  del.type = "button";
  del.className = "btn-delete";
  del.setAttribute("aria-label", "删除");
  del.textContent = "×";
  del.addEventListener("click", () => removeTodo(todo.id, li));

  li.append(check, text, del);
  return li;
}

function startEdit(li, todo) {
  const textEl = li.querySelector(".todo-text");
  if (!textEl) return;

  const edit = document.createElement("input");
  edit.type = "text";
  edit.className = "todo-edit";
  edit.value = todo.text;
  edit.maxLength = 200;

  textEl.replaceWith(edit);
  edit.focus();
  edit.setSelectionRange(edit.value.length, edit.value.length);

  const finish = (save) => {
    const next = edit.value.trim();
    if (save && next && next !== todo.text) {
      todo.text = next;
      saveTodos();
    }
    render();
  };

  edit.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      finish(true);
    } else if (e.key === "Escape") {
      finish(false);
    }
  });

  edit.addEventListener("blur", () => finish(true));
}

function addTodo(text) {
  todos.unshift({ id: uid(), text, done: false });
  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return;
  todo.done = !todo.done;
  saveTodos();
  render();
}

function removeTodo(id, li) {
  li.classList.add("is-leaving");
  setTimeout(() => {
    todos = todos.filter((t) => t.id !== id);
    saveTodos();
    render();
  }, 180);
}

function clearCompleted() {
  todos = todos.filter((t) => !t.done);
  saveTodos();
  render();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);
  input.value = "";
  input.focus();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    render();
  });
});

clearBtn.addEventListener("click", clearCompleted);

render();
input.focus();
