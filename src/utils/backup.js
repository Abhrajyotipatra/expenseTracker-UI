import { exportBackup } from "../api/backupApi";

// asks the server for all my data and saves it as a .json file on this device. Returns the export time.
export const downloadBackup = async (prefix = "expense-tracker-backup") => {
  const res = await exportBackup();
  const day = new Date().toISOString().slice(0, 10);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" }));
  link.download = `${prefix}-${day}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
  return res.data.exportedAt;
};
