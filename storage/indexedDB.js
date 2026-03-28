let dbPromise;

const openDB = () => {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open("TasksDB", 1);

    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("tasks")) {
        db.createObjectStore("tasks", { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
};

const runRequest = async (mode, operation) => {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction("tasks", mode);
    const store = tx.objectStore("tasks");
    const request = operation(store);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    tx.onabort = () => reject(tx.error);
  });
};

export const addTask = async (task) => {
  await runRequest("readwrite", (store) => store.add(task));
};

export const getTasks = async () => {
  const tasks = await runRequest("readonly", (store) => store.getAll());
  return tasks.sort((a, b) => b.id - a.id);
};

export const deleteTask = async (id) => {
  await runRequest("readwrite", (store) => store.delete(id));
};

export const updateTask = async (task) => {
  await runRequest("readwrite", (store) => store.put(task));
};