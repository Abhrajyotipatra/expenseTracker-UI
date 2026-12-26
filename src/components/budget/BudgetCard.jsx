import { useState } from "react";
import GlassCard from "../common/GlassCard";
import { formatCurrency } from "../../utils/format";

// one category: spent so far vs its limit (limit 0 = no limit set)
function BudgetCard({ name, color, spent, limit, onSave, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const status = limit <= 0 ? "none" : pct > 100 ? "over" : pct >= 80 ? "near" : "ok";
  const barColor = { over: "#EF4444", near: "#F59E0B", ok: "#10B981", none: "#10B981" }[status];
  const message = {
    none: "Set a limit to track this category",
    over: `Over by ${formatCurrency(spent - limit)}`,
    near: `${formatCurrency(limit - spent)} left · almost at the limit`,
    ok: `${formatCurrency(limit - spent)} left`,
  }[status];
  const messageColor = { over: "#FCA5A5", near: "#FCD34D" }[status] || "#94A3B8";

  const startEdit = () => {
    setDraft(limit > 0 ? String(limit) : "");
    setEditing(true);
  };

  const save = async () => {
    if (!(Number(draft) > 0)) return;
    await onSave(Number(draft));
    setEditing(false);
  };

  return (
    <GlassCard className="min-w-[300px] flex-1 p-5">
      <div className="flex items-center justify-between gap-2.5">
        <span className="flex items-center gap-2 font-semibold">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
          {name}
        </span>
        <span className="text-[13px] text-sub">{limit > 0 ? `${pct}%` : "No limit"}</span>
      </div>
      <div className="mt-2.5 flex items-baseline justify-between">
        <span className="text-[22px] font-bold">{formatCurrency(spent)}</span>
        <span className="text-[13px] text-sub">spent this month</span>
      </div>
      <div className="mt-2.5 h-2 rounded bg-[#243049]">
        <div className="h-2 rounded" style={{ width: `${Math.min(100, pct)}%`, background: barColor }} />
      </div>
      <div className="mt-2 text-[13px]" style={{ color: messageColor }}>
        {message}
      </div>

      {!editing && (
        <div className="mt-3.5 flex items-center justify-between gap-2.5 border-t border-[#243049] pt-3">
          <span className="text-sm text-soft">{limit > 0 ? `Limit ${formatCurrency(limit)} / month` : "No limit set"}</span>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label={`${limit > 0 ? "Edit limit for" : "Set budget for"} ${name}`}
              onClick={startEdit}
              className="btn-ghost !text-accent"
            >
              {limit > 0 ? "Edit" : "Set budget"}
            </button>
            {limit > 0 && (
              <button type="button" aria-label={`Remove limit for ${name}`} onClick={onRemove} className="btn-ghost !text-danger">
                Remove
              </button>
            )}
          </div>
        </div>
      )}

      {editing && (
        <div className="mt-3.5 border-t border-[#243049] pt-3">
          <label className="block">
            <span className="text-[13px] text-soft">Monthly limit for {name} (₹)</span>
            <input
              type="number"
              min="0"
              aria-label={`Monthly limit for ${name}`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="field mt-1.5"
            />
          </label>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={save} className="btn-primary !px-4 !py-2">
              Save
            </button>
            <button type="button" onClick={() => setEditing(false)} className="btn-ghost">
              Cancel
            </button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}

export default BudgetCard;
