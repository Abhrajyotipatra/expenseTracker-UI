import GlassCard from "../common/GlassCard";
import Tip from "../common/Tip";
import { useTip } from "../../utils/useTip";
import { formatCurrency } from "../../utils/format";

// months: [{ label, total }] oldest first
function MonthlyBars({ months }) {
  const max = Math.max(1, ...months.map((m) => m.total));
  const { hot, bind } = useTip();

  return (
    <GlassCard className="min-w-[340px] flex-1 p-5">
      <h2 className="mb-4 text-base font-semibold">Monthly Spending</h2>
      <div className="flex h-[200px] items-end gap-4">
        {months.map((m) => {
          const h = Math.max(6, Math.round((m.total / max) * 130));
          const on = hot === m.label;
          return (
            <button
              key={m.label}
              type="button"
              {...bind(m.label)}
              aria-label={`${m.label} ${formatCurrency(m.total)}`}
              className={`relative flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-end gap-1.5 text-inherit ${on ? "z-[6]" : ""}`}
            >
              <span className="text-xs font-semibold text-soft">{formatCurrency(m.total)}</span>
              <div className="w-full max-w-14 rounded-t-md bg-brand transition-[filter]" style={{ height: h, filter: on ? "brightness(1.25)" : "none" }} />
              <span className="text-xs text-sub">{m.label}</span>
              <Tip show={on} label={m.label} value={formatCurrency(m.total)} style={{ left: "50%", bottom: h + 44 }} />
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}

export default MonthlyBars;
