const KEY_TASK_TITLE = "tempTaskTitle";
const KEY_TASK_DESCRIPTION = "tempTaskDescription";

export const saveTempTaskDraft = ({ text = "", description = "" }) => {
  sessionStorage.setItem(KEY_TASK_TITLE, text);
  sessionStorage.setItem(KEY_TASK_DESCRIPTION, description);
};

export const getTempTaskDraft = () => {
  const legacyText = sessionStorage.getItem("tempTask");
  const text = sessionStorage.getItem(KEY_TASK_TITLE);
  const description = sessionStorage.getItem(KEY_TASK_DESCRIPTION);

  return {
    text: text ?? legacyText ?? "",
    description: description ?? ""
  };
};

export const clearTempTaskDraft = () => {
  sessionStorage.removeItem(KEY_TASK_TITLE);
  sessionStorage.removeItem(KEY_TASK_DESCRIPTION);
  sessionStorage.removeItem("tempTask");
};