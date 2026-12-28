import api from "./axios";

export const exportBackup = () => api.get("/backup/export");

export const previewBackup = (data) => api.post("/backup/preview", { data });

export const importBackup = (data, mode) => api.post("/backup/import", { data, mode });
