export const saveTempTask = (value) => {
  sessionStorage.setItem("tempTask", value);
};

export const getTempTask = () => {
  return sessionStorage.getItem("tempTask");
};

export const clearTempTask = () => {
  sessionStorage.removeItem("tempTask");
};