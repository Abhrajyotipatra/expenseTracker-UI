import { useState } from "react";
import { addAccountEntry, createAccount } from "../../api/savingsApi";
import { formatCurrency } from "../../utils/format";

const TYPES = ["Bank", "FD", "Cash", "Other"];

function Shell({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" onClick={(e) => e.stopPropagation()} aria-modal="true" aria-label={title} className="max-h-full w-full max-w-[480px] overflow-y-auto">
        <h2 className="text-[22px] font-semibold">{title}</h2>
        <div className="mt-3 rounded-2xl border border-white/10 bg-panel p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">{children}</div>
      </div>
    </div>
  );
}

export function AddAccountModal({ onClose, onSaved }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("Bank");
  const [balance, setBalance] = useState("");
  const [error, setError] = useState("");

  const save = async () => {
    if (!name.trim()) return setError("Enter an account name.");
    try {
      await createAccount({ name: name.trim(), type, balance: Number(balance) || 0 });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the account.");
    }
  };

  return (
    <Shell title="Add savings account" onClose={onClose}>
      {error && <p className="mb-4 text-danger">{error}</p>}
      <label className="mb-4 block">
        <span className="text-sm font-medium text-soft">Name (e.g. SBI Savings)</span>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="field mt-1.5" />
      </label>
      <div className="mb-4">
        <span className="text-sm font-medium text-soft">Type</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] ${type === t ? "border-bright bg-nb text-accent" : "border-white/10 bg-white/5 text-soft"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <label className="mb-6 block">
        <span className="text-sm font-medium text-soft">Current balance (₹)</span>
        <input type="number" min="0" value={balance} onChange={(e) => setBalance(e.target.value)} className="field mt-1.5" />
      </label>
      <div className="flex gap-3">
        <button type="button" onClick={save} className="btn-primary">
          Add account
        </button>
        <button type="button" onClick={onClose} className="btn-ghost !px-5 !py-2.5">
          Cancel
        </button>
      </div>
    </Shell>
  );
}

const TITLES = { dep: "Deposit to", wd: "Withdraw from", fix: "Fix balance of" };
const BUTTONS = { dep: "Add deposit", wd: "Add withdrawal", fix: "Fix balance" };

// kind: "dep" | "wd" | "fix". quick: { label, amount, note } fills the amount with this month's saved money.
export function EntryModal({ account, kind, quick, onClose, onSaved }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const amountN = Number(amount);
  const diff = kind === "fix" && amount !== "" && amountN >= 0 ? amountN - account.balance : 0;

  const save = async () => {
    if (amount === "" || !(amountN >= 0)) return setError(kind === "fix" ? "Enter the balance shown in your bank." : "Enter an amount greater than 0.");
    if (kind !== "fix" && !(amountN > 0)) return setError("Enter an amount greater than 0.");
    if (kind === "wd" && amountN > account.balance) return setError(`Withdrawal is more than the balance (${formatCurrency(account.balance)}).`);
    try {
      await addAccountEntry(account._id, { kind, amount: amountN, note });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save.");
    }
  };

  return (
    <Shell title={`${TITLES[kind]} ${account.name}`} onClose={onClose}>
      {error && <p className="mb-4 text-danger">{error}</p>}
      <div className="mb-4 text-sm text-sub">
        Current balance: <span className="font-semibold text-ink">{formatCurrency(account.balance)}</span>
      </div>
      <label className="mb-3 block">
        <span className="text-sm font-medium text-soft">{kind === "fix" ? "Balance shown in your bank (₹)" : "Amount (₹)"}</span>
        <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} className="field mt-1.5" />
      </label>
      {kind === "dep" && quick && quick.amount > 0 && (
        <button
          type="button"
          onClick={() => {
            setAmount(String(quick.amount));
            if (!note) setNote(quick.note);
          }}
          className="mb-4 inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-dashed border-accent bg-white/[0.04] px-3 py-2 text-[13px] font-semibold text-accent"
        >
          Use {quick.label} saved · {formatCurrency(quick.amount)}
        </button>
      )}
      {kind === "fix" && diff !== 0 && (
        <div className="mb-4 rounded-[10px] bg-white/5 px-3 py-2.5 text-[13px] text-soft">
          {diff > 0 ? "+" : "−"}
          {formatCurrency(Math.abs(diff))} will be added to history as a correction.
        </div>
      )}
      <label className="mb-6 block">
        <span className="text-sm font-medium text-soft">Note (optional)</span>
        <input type="text" maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} className="field mt-1.5" />
      </label>
      <div className="flex gap-3">
        <button type="button" onClick={save} className="btn-primary">
          {BUTTONS[kind]}
        </button>
        <button type="button" onClick={onClose} className="btn-ghost !px-5 !py-2.5">
          Cancel
        </button>
      </div>
    </Shell>
  );
}
