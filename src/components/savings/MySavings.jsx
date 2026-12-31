import { useState } from "react";
import GlassCard from "../common/GlassCard";
import { deleteAccount } from "../../api/savingsApi";
import { formatCurrency } from "../../utils/format";
import { AddAccountModal, EntryModal } from "./AccountModals";

const PER_PAGE = 5;
const ICONS = { Bank: "🏦", FD: "📈", Cash: "💵", Other: "💼" };
const COLORS = { Bank: "#22D3EE", FD: "#A78BFA", Cash: "#FBBF24", Other: "#34D399" };

// entry dates are real times (not midnight UTC), so show them in the user's own day
const dayOf = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const entryLook = (e) =>
  e.kind === "dep"
    ? { sign: "+", color: "#6EE7B7", tint: "rgba(16,185,129,0.15)", text: `+${formatCurrency(e.amount)}`, fallback: "Deposit" }
    : e.kind === "wd"
      ? { sign: "−", color: "#FCA5A5", tint: "rgba(239,68,68,0.15)", text: `−${formatCurrency(e.amount)}`, fallback: "Withdrawal" }
      : { sign: "≈", color: "#93C5FD", tint: "rgba(96,165,250,0.15)", text: `${e.amount < 0 ? "−" : "+"}${formatCurrency(Math.abs(e.amount))}`, fallback: "Balance corrected" };

function Arrow({ dir, label, onClick, disabled }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-ink transition-opacity disabled:cursor-default disabled:opacity-35">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
      </svg>
    </button>
  );
}

function AccountRow({ account, onAction, onDelete }) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const color = COLORS[account.type] || COLORS.Other;
  const pages = Math.max(1, Math.ceil(account.entries.length / PER_PAGE));
  const shown = account.entries.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const updated = account.entries.length ? `updated ${dayOf(account.entries[0].date)}` : "no entries yet";

  return (
    <div className="rounded-[14px] border border-white/[0.08] bg-white/[0.04] px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg" style={{ background: `${color}26`, color }}>
            {ICONS[account.type] || ICONS.Other}
          </span>
          <div className="min-w-0">
            <div className="truncate font-semibold">{account.name}</div>
            <div className="mt-px text-xs text-sub">
              {account.type} · {updated}
            </div>
          </div>
        </div>
        <div className="text-[22px] font-bold">{formatCurrency(account.balance)}</div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onAction(account, "dep")} className="cursor-pointer rounded-lg bg-emerald-600 px-3.5 py-2 text-[13px] font-semibold text-white">
          + Deposit
        </button>
        <button type="button" onClick={() => onAction(account, "wd")} className="btn-ghost !px-3.5 !py-2 !text-[13px] !font-semibold !text-danger">
          − Withdraw
        </button>
        <button type="button" onClick={() => onAction(account, "fix")} className="btn-ghost !px-3.5 !py-2 !text-[13px]">
          Fix balance
        </button>
        <span className="ml-auto flex items-center gap-3">
          <button type="button" onClick={() => onDelete(account)} className="cursor-pointer text-[13px] text-sub hover:text-danger">
            Delete
          </button>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="cursor-pointer text-[13px] font-semibold text-accent">
            {open ? "Hide history" : `History (${account.entries.length})`}
          </button>
        </span>
      </div>

      {open && (
        <div className="mt-2.5 border-t border-white/[0.08] pt-1.5">
          {shown.length === 0 && <div className="py-2.5 text-[13px] text-sub">No history yet. Use Deposit to add the first entry.</div>}
          {shown.map((e) => {
            const look = entryLook(e);
            return (
              <div key={e._id} className="flex items-center justify-between gap-2.5 border-b border-white/5 py-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-sm font-bold" style={{ background: look.tint, color: look.color }}>
                    {look.sign}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm">{e.note || look.fallback}</div>
                    <div className="text-xs text-sub">{dayOf(e.date)}</div>
                  </div>
                </div>
                <span className="font-semibold" style={{ color: look.color }}>
                  {look.text}
                </span>
              </div>
            );
          })}
          {account.entries.length > PER_PAGE && (
            <div className="flex items-center justify-between gap-2.5 pt-2.5">
              <span className="text-xs text-sub">
                {page * PER_PAGE + 1}–{Math.min(account.entries.length, (page + 1) * PER_PAGE)} of {account.entries.length}
              </span>
              <div className="flex gap-2">
                <Arrow dir="left" label="Previous entries" onClick={() => setPage(page - 1)} disabled={page === 0} />
                <Arrow dir="right" label="Next entries" onClick={() => setPage(page + 1)} disabled={page >= pages - 1} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// savings kept outside the app. quick = { label, amount, note } is this month's saved money, for a one tap deposit.
function MySavings({ accounts, goalsTotal, quick, onChange }) {
  const [adding, setAdding] = useState(false);
  const [entry, setEntry] = useState(null); // { account, kind }
  const [error, setError] = useState("");
  const inAccounts = accounts.reduce((sum, a) => sum + a.balance, 0);

  const remove = async (account) => {
    if (!window.confirm(`Delete "${account.name}" and its history?`)) return;
    try {
      await deleteAccount(account._id);
      onChange();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the account.");
    }
  };

  return (
    <>
    <GlassCard className="mt-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h2 className="text-base font-semibold">My Savings</h2>
          <div className="mt-0.5 text-[13px] text-sub">Bank, FD and cash savings you keep outside this app</div>
        </div>
        <button type="button" onClick={() => setAdding(true)} className="btn-ghost !px-3.5 !py-2 !font-semibold !text-accent">
          + Add account
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <div className="min-w-[200px] flex-1 rounded-[14px] border border-white/20 p-4" style={{ background: "linear-gradient(135deg, rgba(var(--t-g2),0.85), rgba(var(--t-g1),0.85))" }}>
          <div className="text-[13px] text-ink">Total savings</div>
          <div className="mt-1 text-[28px] font-bold text-white">{formatCurrency(inAccounts + goalsTotal)}</div>
          <div className="mt-0.5 text-xs text-ink">accounts + goals</div>
        </div>
        <div className="min-w-[200px] flex-1 rounded-[14px] border border-white/[0.08] bg-white/[0.04] p-4">
          <div className="text-[13px] text-sub">In accounts</div>
          <div className="mt-1 text-[22px] font-bold">{formatCurrency(inAccounts)}</div>
          <div className="mt-0.5 text-xs text-sub">
            {accounts.length} {accounts.length === 1 ? "account" : "accounts"}
          </div>
        </div>
        <div className="min-w-[200px] flex-1 rounded-[14px] border border-white/[0.08] bg-white/[0.04] p-4">
          <div className="text-[13px] text-sub">In goals</div>
          <div className="mt-1 text-[22px] font-bold">{formatCurrency(goalsTotal)}</div>
          <div className="mt-0.5 text-xs text-sub">kept separate from accounts</div>
        </div>
      </div>

      {error && <p className="mt-3 text-danger">{error}</p>}
      {accounts.length === 0 && <p className="mt-4 text-sub">No accounts yet. Click + Add account to add your bank, FD or cash savings.</p>}
      <div className="mt-4 flex flex-col gap-2.5">
        {accounts.map((a) => (
          <AccountRow key={a._id} account={a} onAction={(account, kind) => setEntry({ account, kind })} onDelete={remove} />
        ))}
      </div>
    </GlassCard>
    {adding && (
      <AddAccountModal
        onClose={() => setAdding(false)}
        onSaved={() => {
          setAdding(false);
          onChange();
        }}
      />
    )}
    {entry && (
      <EntryModal
        account={entry.account}
        kind={entry.kind}
        quick={quick}
        onClose={() => setEntry(null)}
        onSaved={() => {
          setEntry(null);
          onChange();
        }}
      />
    )}
    </>
  );
}

export default MySavings;
