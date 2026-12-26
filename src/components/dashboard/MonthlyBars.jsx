import GlassCard from "../common/GlassCard";
import { formatCurrency } from "../../utils/format";

// months: [{ label, total }] oldest first
function MonthlyBars({ months }) {
  const max = Math.max(1, ...months.map((m) => m.total));

  return (
    <GlassCard className="min-w-[340px] flex-1 p-5">
      <h2 className="mb-4 text-base font-semibold">Monthly Spending</h2>
      <div className="flex h-[200px] items-end gap-4">
        {months.map((m) => (
          <div key={m.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-xs font-semibold text-soft">{formatCurrency(m.total)}</span>
            <div
              className="w-full max-w-14 rounded-t-md bg-brand"
              style={{ height: Math.max(6, Math.round((m.total / max) * 130)) }}
            />
            <span className="text-xs text-sub">{m.label}</span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

export default MonthlyBars;
