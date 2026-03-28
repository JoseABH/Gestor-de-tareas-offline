import { saveTheme, getTheme } from "./storage/localStorage.js";
import { saveTempTaskDraft, getTempTaskDraft, clearTempTaskDraft } from "./storage/sessionStorage.js";
import { addTask, getTasks, deleteTask, updateTask } from "./storage/indexedDB.js";

const form = document.getElementById("taskForm");
const input = document.getElementById("taskInput");
const descriptionInput = document.getElementById("taskDescription");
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
  const draftValue = getTempTaskDraft();
  const hasDraft = draftValue.text.trim() || draftValue.description.trim();
  const draftChars = draftValue.text.length + draftValue.description.length;

  themeState.textContent = isDark ? "dark" : "light";
  sessionState.textContent = hasDraft ? `Borrador (${draftChars} caracteres)` : "Vacío";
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

const restoredDraft = getTempTaskDraft();
input.value = restoredDraft.text;
descriptionInput.value = restoredDraft.description;
draftStatus.textContent = input.value.trim() || descriptionInput.value.trim() ? "Borrador restaurado de SessionStorage" : "Sin borrador activo";

const syncDraft = () => {
  const draft = {
    text: input.value,
    description: descriptionInput.value
  };

  saveTempTaskDraft(draft);
  draftStatus.textContent = draft.text.trim() || draft.description.trim() ? "Borrador guardado automáticamente" : "Sin borrador activo";
  updateStorageIndicators();
};

input.addEventListener("input", syncDraft);
descriptionInput.addEventListener("input", syncDraft);

form.onsubmit = async (e) => {
  e.preventDefault();

  const text = input.value.trim();
  const description = descriptionInput.value.trim();
  if (!text) {
    draftStatus.textContent = "Escribe una tarea antes de guardar";
    input.focus();
    return;
  }

  const task = {
    id: Date.now(),
    text,
    description,
    completed: false
  };

  await addTask(task);
  clearTempTaskDraft();
  input.value = "";
  descriptionInput.value = "";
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

  const content = document.createElement("div");
  content.className = "task-content";

  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.text;

  const description = document.createElement("p");
  description.className = "task-description";
  description.textContent = task.description || "Sin descripcion";

  content.append(title, description);

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "task-btn";
  editBtn.textContent = "Editar";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "task-btn delete";
  deleteBtn.textContent = "Eliminar";

  editBtn.addEventListener("click", async () => {
    const nextTitle = window.prompt("Editar nombre de la tarea", task.text);
    if (nextTitle === null) {
      return;
    }

    const normalizedTitle = nextTitle.trim();
    if (!normalizedTitle) {
      draftStatus.textContent = "El nombre de la tarea no puede quedar vacio";
      return;
    }

    const nextDescription = window.prompt("Editar descripcion de la tarea", task.description || "");
    if (nextDescription === null) {
      return;
    }

    await updateTask({
      ...task,
      text: normalizedTitle,
      description: nextDescription.trim()
    });
    await renderTasks();
  });

  checkbox.addEventListener("change", async () => {
    await updateTask({ ...task, completed: checkbox.checked });
    await renderTasks();
  });

  deleteBtn.addEventListener("click", async () => {
    await deleteTask(task.id);
    await renderTasks();
  });

  actions.append(editBtn, deleteBtn);
  li.append(checkbox, content, actions);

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