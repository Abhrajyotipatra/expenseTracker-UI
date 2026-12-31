import { useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { downloadBackup } from "../../utils/backup";
import { timeAgo } from "../../utils/notifications";
import GlassCard from "../common/GlassCard";
import ImportModal from "./ImportModal";

function BackupCard() {
  const { settings, patch } = useSettings();
  const [importing, setImporting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleExport = async () => {
    setError("");
    setBusy(true);
    try {
      patch({ lastBackupAt: await downloadBackup() });
    } catch (err) {
      setError(err.response?.data?.message || "Could not export your data.");
    } finally {
      setBusy(false);
    }
  };

  const last = settings.lastBackupAt;
  const lastText = last
    ? `Last backup: ${new Date(last).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })} · ${timeAgo(last).toLowerCase()}`
    : "No backup yet";

  return (
    <>
    <GlassCard className="mt-5 p-6">
      <h2 className="text-base font-semibold">Backup &amp; Restore</h2>
      <p className="mt-0.5 mb-4 text-sm text-sub">
        Download all your data as one JSON file. If you ever delete something by mistake, import the file to get it back. No password or PIN is stored in the file.
      </p>
      {error && <p className="mb-3 text-danger">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={handleExport} className="btn-primary flex items-center gap-2 disabled:opacity-60">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
          </svg>
          {busy ? "Preparing..." : "Export data (JSON)"}
        </button>
        <button type="button" onClick={() => setImporting(true)} className="btn-ghost flex items-center gap-2 !px-4 !py-2.5">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 15V3M7 8l5-5 5 5M4 21h16" />
          </svg>
          Import data (JSON)
        </button>
      </div>
      <div className="mt-3.5 flex items-center gap-2 text-[13px] text-soft">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <span>{lastText}</span>
      </div>
      <p className="mt-2.5 text-xs text-sub">Lost your whole account? Sign up again with the same email, then import your file here.</p>

    </GlassCard>
    {importing && <ImportModal onClose={() => setImporting(false)} />}
    </>
  );
}

export default BackupCard;
