import GlassCard from "../common/GlassCard";
import { formatCurrency } from "../../utils/format";
import { formatSigned } from "../../utils/savings";

function Arrow({ dir, label, onClick, disabled }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-ink transition-opacity disabled:cursor-default disabled:opacity-35">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
      </svg>
    </button>
  );
}

// the cards for ONE month. The arrows change the month, the income typed here is only for that month.
function SavingsStats({ monthLabel, monthShort, onPrev, onNext, hasPrev, hasNext, incomeInput, onIncomeChange, onIncomeSave, incomeNote, spent, saved, rate }) {
  const overspent = saved < 0;

  return (
    <div className="my-5 flex flex-wrap gap-4">
      <GlassCard className="min-w-[220px] flex-1 !rounded-[20px] p-[22px]">
        <div className="flex items-center justify-between gap-2">
          <Arrow dir="left" label="Previous month" onClick={onPrev} disabled={!hasPrev} />
          <span className="text-[15px] font-bold">{monthLabel}</span>
          <Arrow dir="right" label="Next month" onClick={onNext} disabled={!hasNext} />
        </div>
        <label className="mt-3 block">
          <span className="text-sm text-sub">Income for this month (₹)</span>
          <input
            type="number"
            min="0"
            value={incomeInput}
            onChange={(e) => onIncomeChange(e.target.value)}
            onBlur={onIncomeSave}
            className="field mt-1.5 !px-2.5 !py-2 !text-2xl !font-bold"
          />
        </label>
        <div className={`mt-2 flex items-center gap-1.5 text-[13px] ${incomeNote.own ? "text-emerald-300" : "text-amber-300"}`}>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
          {incomeNote.text}
        </div>
      </GlassCard>

      <GlassCard className="min-w-[220px] flex-1 !rounded-[20px] p-[22px]">
        <div className="text-sm text-sub">Spent in {monthShort}</div>
        <div className="mt-1.5 text-[32px] font-bold">{formatCurrency(spent)}</div>
        <div className="mt-1 text-[13px] text-sub">{monthLabel}</div>
      </GlassCard>

      <div
        className={`min-w-[220px] flex-1 rounded-[20px] border border-white/20 p-[22px] shadow-[0_8px_32px_rgba(0,0,0,0.3)] ${
          overspent ? "bg-gradient-to-br from-red-700/85 to-rose-800/85" : ""
        }`}
        style={overspent ? undefined : { background: "linear-gradient(135deg, rgba(var(--t-g2),0.85), rgba(var(--t-g1),0.85))" }}
      >
        <div className="text-sm text-ink">Saved in {monthShort}</div>
        <div className="mt-1.5 text-[32px] font-bold text-white">{formatSigned(saved)}</div>
        <div className="mt-1 text-[13px] text-ink">
          {overspent ? "Spending is more than income" : `${rate}% of income saved`}
        </div>
      </div>
    </div>
  );
}

export default SavingsStats;
