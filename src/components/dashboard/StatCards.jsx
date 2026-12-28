import GlassCard from "../common/GlassCard";
import { useCategories } from "../../context/CategoryContext";
import { formatCurrency } from "../../utils/format";

function StatCards({ total, count, thisMonth, monthLabel, topCategory }) {
  const { getColor } = useCategories();
  return (
    <div className="my-5 flex flex-wrap gap-4">
      <div
        className="min-w-[220px] flex-1 rounded-[20px] border border-white/20 p-[22px] shadow-[0_8px_32px_rgba(var(--t-g1),0.3)]"
        style={{ background: "linear-gradient(135deg, rgba(var(--t-g1),0.85), rgba(var(--t-g2),0.85))" }}
      >
        <div className="text-sm text-white/80">Total Spent</div>
        <div className="mt-1.5 text-[32px] font-bold text-white">{formatCurrency(total)}</div>
        <div className="mt-1 text-[13px] text-white/70">{count} expenses</div>
      </div>

      <GlassCard className="min-w-[150px] flex-1 !rounded-[20px] p-4 md:min-w-[220px] md:p-[22px]">
        <div className="text-sm text-sub">This Month</div>
        <div className="mt-1.5 text-2xl font-bold md:text-[32px]">{formatCurrency(thisMonth)}</div>
        <div className="mt-1 text-[13px] text-sub">{monthLabel}</div>
      </GlassCard>

      <GlassCard className="min-w-[150px] flex-1 !rounded-[20px] p-4 md:min-w-[220px] md:p-[22px]">
        <div className="text-sm text-sub">Top Category</div>
        <div className="mt-1.5 flex items-center gap-2 text-xl font-bold md:gap-2.5 md:text-[32px]">
          {topCategory && (
            <span
              className="h-3.5 w-3.5 rounded-full"
              style={{ background: getColor(topCategory.category) }}
            />
          )}
          {topCategory ? topCategory.category : "-"}
        </div>
        <div className="mt-1 text-[13px] text-sub">
          {formatCurrency(topCategory ? topCategory.total : 0)} spent here
        </div>
      </GlassCard>
    </div>
  );
}

export default StatCards;
