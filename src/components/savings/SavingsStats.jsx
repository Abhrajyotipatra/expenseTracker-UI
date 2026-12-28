import GlassCard from "../common/GlassCard";
import { formatCurrency } from "../../utils/format";
import { formatSigned } from "../../utils/savings";

function SavingsStats({ incomeInput, onIncomeChange, onIncomeSave, spent, saved, rate, monthLabel }) {
  const overspent = saved < 0;

  return (
    <div className="my-5 flex flex-wrap gap-4">
      <GlassCard className="min-w-[220px] flex-1 !rounded-[20px] p-[22px]">
        <label className="block">
          <span className="text-sm text-sub">Monthly income (₹)</span>
          <input
            type="number"
            min="0"
            value={incomeInput}
            onChange={(e) => onIncomeChange(e.target.value)}
            onBlur={onIncomeSave}
            className="field mt-1.5 !px-2.5 !py-2 !text-2xl !font-bold"
          />
        </label>
        <div className="mt-1.5 text-[13px] text-sub">Type here to change it</div>
      </GlassCard>

      <GlassCard className="min-w-[220px] flex-1 !rounded-[20px] p-[22px]">
        <div className="text-sm text-sub">Spent this month</div>
        <div className="mt-1.5 text-[32px] font-bold">{formatCurrency(spent)}</div>
        <div className="mt-1 text-[13px] text-sub">{monthLabel}</div>
      </GlassCard>

      <div
        className={`min-w-[220px] flex-1 rounded-[20px] border border-white/20 p-[22px] shadow-[0_8px_32px_rgba(0,0,0,0.3)] ${
          overspent ? "bg-gradient-to-br from-red-700/85 to-rose-800/85" : ""
        }`}
        style={overspent ? undefined : { background: "linear-gradient(135deg, rgba(var(--t-g2),0.85), rgba(var(--t-g1),0.85))" }}
      >
        <div className="text-sm text-ink">Saved this month</div>
        <div className="mt-1.5 text-[32px] font-bold text-white">{formatSigned(saved)}</div>
        <div className="mt-1 text-[13px] text-ink">
          {overspent ? "Spending is more than income" : `${rate}% of income saved`}
        </div>
      </div>
    </div>
  );
}

export default SavingsStats;
