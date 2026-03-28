import { saveTheme, getTheme } from "./storage/localStorage.js";
import { saveTempTask, getTempTask, clearTempTask } from "./storage/sessionStorage.js";
import { addTask, getTasks, deleteTask, updateTask } from "./storage/indexedDB.js";

const form = document.getElementById("taskForm");
const input = document.getElementById("taskInput");
const list = document.getElementById("taskList");
const themeBtn = document.getElementById("toggleTheme");
const taskCounter = document.getElementById("taskCounter");
const emptyState = document.getElementById("emptyState");
const draftStatus = document.getElementById("draftStatus");
const themeState = document.getElementById("themeState");
const sessionState = document.getElementById("sessionState");
const dbState = document.getElementById("dbState");
const syncInfo = document.getElementById("syncInfo");

let cachedTasks = [];

const formatTime = (date = new Date()) => {
  return new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(date);
};

const updateStorageIndicators = (tasks = cachedTasks) => {
  const isDark = document.body.classList.contains("dark");
  const draftValue = getTempTask() || "";

  themeState.textContent = isDark ? "dark" : "light";
  sessionState.textContent = draftValue.trim() ? `Borrador (${draftValue.length} caracteres)` : "Vacío";
  dbState.textContent = `${tasks.length} ${tasks.length === 1 ? "registro" : "registros"}`;
  syncInfo.textContent = `Sincronización: ${formatTime()}`;
};

const updateTheme = (theme) => {
  document.body.classList.toggle("dark", theme === "dark");
  saveTheme(theme);
  updateStorageIndicators();
};

const savedTheme = getTheme();
if (savedTheme === "dark") {
  document.body.classList.add("dark");
}

themeBtn.onclick = () => {
  const theme = document.body.classList.contains("dark") ? "dark" : "light";
  updateTheme(theme === "dark" ? "light" : "dark");
};

input.value = getTempTask() || "";
draftStatus.textContent = input.value.trim() ? "Borrador restaurado de SessionStorage" : "Sin borrador activo";

input.addEventListener("input", (e) => {
  const value = e.target.value;
  saveTempTask(value);
  draftStatus.textContent = value.trim() ? "Borrador guardado automáticamente" : "Sin borrador activo";
  updateStorageIndicators();
});

form.onsubmit = async (e) => {
  e.preventDefault();

  const text = input.value.trim();
  if (!text) {
    draftStatus.textContent = "Escribe una tarea antes de guardar";
    input.focus();
    return;
  }

  const task = {
    id: Date.now(),
    text,
    completed: false
  };

  await addTask(task);
  clearTempTask();
  input.value = "";
  draftStatus.textContent = "Sin borrador activo";
  await renderTasks();
};

const createTaskItem = (task) => {
  const li = document.createElement("li");
  li.className = `task-item${task.completed ? " is-completed" : ""}`;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.completed;

  const text = document.createElement("p");
  text.textContent = task.text;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "task-btn delete";
  deleteBtn.textContent = "Eliminar";

  checkbox.addEventListener("change", async () => {
    await updateTask({ ...task, completed: checkbox.checked });
    await renderTasks();
  });

  deleteBtn.addEventListener("click", async () => {
    await deleteTask(task.id);
    await renderTasks();
  });

  actions.appendChild(deleteBtn);
  li.append(checkbox, text, actions);

  return li;
};

async function renderTasks() {
  const tasks = await getTasks();
  cachedTasks = tasks;
  list.innerHTML = "";

  tasks.forEach((task) => {
    list.appendChild(createTaskItem(task));
  });

  taskCounter.textContent = `${tasks.length} ${tasks.length === 1 ? "tarea" : "tareas"}`;
  emptyState.style.display = tasks.length ? "none" : "block";
  updateStorageIndicators(tasks);
}

updateStorageIndicators();

renderTasks().catch(() => {
  syncInfo.textContent = "Sincronización: error al cargar IndexedDB";
});