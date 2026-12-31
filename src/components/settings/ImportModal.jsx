import { useState } from "react";
import { importBackup, previewBackup } from "../../api/backupApi";
import { downloadBackup } from "../../utils/backup";

const MAX_BYTES = 10 * 1024 * 1024;

const ROWS = [
  ["expenses", "Expenses"],
  ["categories", "Custom categories"],
  ["budgets", "Budgets"],
  ["recurring", "Recurring expenses"],
  ["goals", "Savings goals"],
  ["incomes", "Monthly incomes"],
  ["accounts", "Savings accounts"],
];

const rowNote = (c) => {
  const parts = [`${c.inFile} in file`];
  if (c.fresh) parts.push(`${c.fresh} new`);
  if (c.already) parts.push(c.already === c.inFile ? "all already here" : `${c.already} already here`);
  if (c.skipped) parts.push(`${c.skipped} unreadable skipped`);
  return parts.join(" · ");
};

// pick file -> preview -> merge or replace -> done
function ImportModal({ onClose }) {
  const [step, setStep] = useState("pick");
  const [fileName, setFileName] = useState("");
  const [data, setData] = useState(null);
  const [preview, setPreview] = useState(null);
  const [mode, setMode] = useState("merge");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const choose = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    if (file.size > MAX_BYTES) return setError("The file is bigger than 10 MB.");
    setBusy(true);
    try {
      const parsed = JSON.parse(await file.text());
      const res = await previewBackup(parsed);
      setData(parsed);
      setPreview(res.data);
      setFileName(file.name);
      setStep("preview");
    } catch (err) {
      setError(err.response?.data?.message || (err instanceof SyntaxError ? "This file is not a valid JSON file." : "Could not read the file."));
    } finally {
      setBusy(false);
    }
  };

  const totalNew = preview ? ROWS.reduce((n, [k]) => n + preview.counts[k].fresh, 0) : 0;
  const replace = mode === "replace";
  const ready = replace ? confirm.trim() === "REPLACE" : totalNew > 0;

  const run = async () => {
    if (!ready || busy) return;
    setError("");
    setBusy(true);
    try {
      if (replace) await downloadBackup("expense-tracker-safety-backup"); // a copy of the current data, in case of a mistake
      const res = await importBackup(data, mode);
      setResult(res.data);
      setStep("done");
    } catch (err) {
      setError(err.response?.data?.message || "Import failed. Your data was not changed.");
    } finally {
      setBusy(false);
    }
  };

  const summary = () => {
    const a = result.added;
    const text = `${a.expenses} expenses, ${a.categories} categories, ${a.budgets} budgets, ${a.recurring} recurring items, ${a.goals} goals, ${a.incomes || 0} monthly incomes, ${a.accounts || 0} savings accounts`;
    return result.mode === "replace" ? `All data replaced with the file: ${text}. Your old data was saved as a backup download.` : `Added ${text}. Items that were already here were skipped.`;
  };

  // after an import the app reloads so every page shows the new data
  const finish = () => (step === "done" ? window.location.reload() : onClose());

  const modeButton = (key, label, sub) => (
    <button key={key} type="button" aria-pressed={mode === key} onClick={() => { setMode(key); setConfirm(""); }} className={`cursor-pointer rounded-[10px] border px-3.5 py-2.5 text-left ${mode === key ? "border-bright bg-nb text-accent" : "border-white/10 bg-white/5 text-soft"}`}>
      <div className="text-sm font-semibold">{label}</div>
      <div className="mt-0.5 text-xs opacity-85">{sub}</div>
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm" onClick={finish}>
      <div role="dialog" onClick={(e) => e.stopPropagation()} aria-modal="true" aria-labelledby="import-title" className="max-h-full w-full max-w-[520px] overflow-y-auto">
        <h2 id="import-title" className="text-[22px] font-semibold">
          Import data
        </h2>
        <div className="mt-3 rounded-2xl border border-white/10 bg-panel p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          {error && <p className="mb-4 text-danger">{error}</p>}

          {step === "pick" && (
            <>
              <label className="relative block cursor-pointer rounded-xl border-2 border-dashed border-[#2a3550] bg-white/[0.03] px-4 py-8 text-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto" aria-hidden="true">
                  <path d="M12 15V3M7 8l5-5 5 5M4 21h16" />
                </svg>
                <div className="mt-2 text-[15px] font-semibold">{busy ? "Reading the file..." : "Choose your backup file"}</div>
                <div className="mt-0.5 text-[13px] text-sub">A .json file exported from this app, up to 10 MB</div>
                <input type="file" accept=".json,application/json" disabled={busy} onChange={choose} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
              </label>
              <button type="button" onClick={onClose} className="btn-ghost mt-5 !px-4 !py-2.5">
                Cancel
              </button>
            </>
          )}

          {step === "preview" && (
            <>
              <div className="rounded-[10px] border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5">
                <div className="truncate text-sm font-semibold">{fileName}</div>
                <div className="text-xs text-sub">
                  File is valid · version {preview.version}
                  {preview.exportedAt ? ` · exported ${new Date(preview.exportedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : ""}
                </div>
              </div>

              <div className="mt-4 text-sm font-medium text-soft">What is inside</div>
              <div className="mt-1.5">
                {ROWS.map(([key, label]) => (
                  <div key={key} className="flex justify-between gap-3 border-t border-[#243049] py-2 text-sm">
                    <span>{label}</span>
                    <span className="text-right text-sub">{rowNote(preview.counts[key])}</span>
                  </div>
                ))}
                {preview.hasSettings && (
                  <div className="flex justify-between gap-3 border-t border-[#243049] py-2 text-sm">
                    <span>Income and settings</span>
                    <span className="text-right text-sub">{replace ? "applied from the file" : "income only if yours is empty"}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 mb-2 text-sm font-medium text-soft">How to import</div>
              <div className="flex flex-col gap-2">
                {modeButton("merge", "Merge (recommended)", "Adds only what is missing. Duplicates are skipped. Nothing is deleted.")}
                {modeButton("replace", "Replace all", "Deletes your current data first, then restores the file exactly.")}
              </div>

              {replace && (
                <>
                  <div className="mt-3.5 rounded-[10px] border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-[13px] text-amber-300">
                    Warning: this deletes all your current expenses, budgets, goals, incomes, savings accounts and recurring items, and puts the file's data in their place. A safety backup of your current data downloads first.
                  </div>
                  <label className="mt-3 block">
                    <span className="text-sm font-medium text-soft">Type REPLACE to confirm</span>
                    <input type="text" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field mt-1.5" />
                  </label>
                </>
              )}

              <div className="mt-5 flex gap-3">
                <button type="button" disabled={!ready || busy} onClick={run} className={`btn-primary disabled:cursor-default disabled:bg-white/10 disabled:text-sub ${replace ? "!bg-red-600 disabled:!bg-white/10" : ""}`}>
                  {busy ? "Importing..." : replace ? "Replace and import" : totalNew ? `Import ${totalNew} new items` : "Nothing new to import"}
                </button>
                <button type="button" onClick={onClose} className="btn-ghost !px-5 !py-2.5">
                  Cancel
                </button>
              </div>
            </>
          )}

          {step === "done" && (
            <div className="py-1 text-center">
              <div className="mx-auto flex h-[52px] w-[52px] items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              </div>
              <div className="mt-3 text-lg font-bold">Import complete</div>
              <div className="mt-1.5 text-sm text-soft">{summary()}</div>
              <button type="button" onClick={finish} className="btn-primary mt-5 !px-5">
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ImportModal;
