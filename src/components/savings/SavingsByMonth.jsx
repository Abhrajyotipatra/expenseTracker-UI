import GlassCard from "../common/GlassCard";
import { formatCurrency, formatMonth } from "../../utils/format";
import { formatSigned } from "../../utils/savings";

function SavingsByMonth({ months, income }) {
  return (
    <GlassCard className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Savings by Month</h2>
        <div className="flex gap-4 text-xs text-soft">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brand" />
            Spent
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Saved
          </span>
        </div>
      </div>

      {months.map((m) => {
        const saved = income - m.total;
        const spentPct = income > 0 ? Math.min(100, Math.round((m.total / income) * 100)) : 100;
        const rate = income > 0 ? Math.round((saved / income) * 100) : 0;
        return (
          <div key={`${m.year}-${m.month}`} className="mb-4">
            <div className="mb-1.5 flex flex-wrap justify-between gap-2">
              <span className="text-soft">{formatMonth(m.year, m.month)}</span>
              <span className={`font-semibold ${saved < 0 ? "text-danger" : "text-emerald-300"}`}>
                {formatSigned(saved)} saved · {rate}%
              </span>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-[5px] bg-[#243049]">
              <div className="bg-brand" style={{ width: `${spentPct}%` }} />
              <div className="bg-emerald-500" style={{ width: `${100 - spentPct}%` }} />
            </div>
            <div className="mt-1 text-xs text-sub">
              Spent {formatCurrency(m.total)} out of {formatCurrency(income)}
            </div>
          </div>
        );
      })}
    </GlassCard>
  );
}

export default SavingsByMonth;
