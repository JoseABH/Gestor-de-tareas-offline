# 📝 Gestor de Tareas Offline

Aplicación web para la gestión de tareas que funciona incluso sin conexión a internet, utilizando tecnologías de almacenamiento en el navegador: **LocalStorage, SessionStorage e IndexedDB**.

---

## 🚀 Descripción

Este proyecto demuestra cómo las aplicaciones web modernas pueden almacenar datos directamente en el navegador del usuario, permitiendo persistencia de información, mejor rendimiento y funcionamiento offline.

La aplicación permite crear, editar, eliminar y marcar tareas como completadas, manteniendo los datos incluso después de recargar o cerrar el navegador.

---

## 🎯 Objetivo

Desarrollar una aplicación que funcione sin depender completamente de internet, utilizando distintos mecanismos de almacenamiento en el navegador según el tipo de información.

---

## 🧠 Tecnologías utilizadas

### 🔹 LocalStorage
- Almacenamiento persistente de datos simples (clave-valor)
- Uso en el proyecto:
  - Guardar el tema (modo claro/oscuro)

---

### 🔹 SessionStorage
- Almacenamiento temporal por sesión
- Se elimina al cerrar la pestaña
- Uso en el proyecto:
  - Guardar el contenido del input mientras el usuario escribe

---

### 🔹 IndexedDB
- Base de datos en el navegador
- Permite almacenar objetos complejos
- Uso en el proyecto:
  - Gestión completa de tareas (CRUD)

---

## ⚙️ Funcionalidades

- ✅ Crear tareas  
- ✏️ Editar tareas  
- ❌ Eliminar tareas  
- ✔️ Marcar tareas como completadas  
- 💾 Persistencia de datos  
- 🌙 Guardado de tema (oscuro/claro)  
- 🔄 Recuperación automática del formulario  
- 📡 Funcionamiento sin conexión (offline)  

---

## 🧪 Cómo ejecutar el proyecto

⚠️ Importante: No abrir el archivo HTML directamente

### Opción 1 (Recomendada)
1. Instalar extensión **Live Server** en VS Code
2. Click derecho en `index.html`
3. Seleccionar **Open with Live Server**

---

### Opción 2 (Node.js)

```bash
npx serve
