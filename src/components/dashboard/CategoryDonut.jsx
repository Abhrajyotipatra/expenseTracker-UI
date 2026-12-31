import GlassCard from "../common/GlassCard";
import { useCategories } from "../../context/CategoryContext";
import { useTip } from "../../utils/useTip";
import { formatCurrency } from "../../utils/format";

const R = 68;
const CIRC = 2 * Math.PI * R;

// data: [{ category, total }] sorted from biggest to smallest
// Hover (laptop) or tap (phone) a slice or its row: the slice grows and the middle shows its name, amount and percent.
function CategoryDonut({ data, total }) {
  const { getColor } = useCategories();
  const { hot, bind } = useTip();

  let used = 0;
  const slices = data.map((item) => {
    const part = total ? item.total / total : 0;
    const len = Math.max(0, part * CIRC - (data.length > 1 ? 2 : 0)); // a small gap between slices
    const slice = { ...item, color: getColor(item.category), dash: `${len} ${CIRC - len}`, offset: -used };
    used += part * CIRC;
    return slice;
  });
  const active = slices.find((s) => s.category === hot);

  return (
    <GlassCard className="min-w-[340px] flex-1 p-5">
      <h2 className="mb-4 text-base font-semibold">Category-wise Spending</h2>
      <div className="flex flex-wrap items-center gap-6">
        <div className="relative h-[170px] w-[170px] shrink-0">
          <svg viewBox="0 0 170 170" width="170" height="170" role="img" aria-label="Category-wise spending" className="block -rotate-90 overflow-visible">
            <circle cx="85" cy="85" r={R} fill="none" stroke="#243049" strokeWidth="34" opacity="0.5" />
            {slices.map((s) => (
              <circle
                key={s.category}
                {...bind(s.category)}
                cx="85"
                cy="85"
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth={hot === s.category ? 40 : 34}
                strokeDasharray={s.dash}
                strokeDashoffset={s.offset}
                opacity={hot && hot !== s.category ? 0.4 : 1}
                className="cursor-pointer outline-none"
                style={{ transition: "stroke-width .18s ease, opacity .18s ease" }}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-[34px] flex flex-col items-center justify-center rounded-full bg-[#101735] text-center">
            <span className="max-w-[90px] truncate text-xs text-sub">{active ? active.category : "Total"}</span>
            <span className="text-[15px] font-bold">{formatCurrency(active ? active.total : total)}</span>
            <span className="min-h-3.5 text-[11px] text-accent">{active && total ? `${Math.round((active.total / total) * 100)}% of total` : ""}</span>
          </div>
        </div>
        <div className="flex min-w-[140px] flex-1 flex-col gap-1">
          {slices.map((s) => (
            <button
              key={s.category}
              type="button"
              {...bind(s.category)}
              className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors ${hot === s.category ? "bg-white/[0.08]" : ""}`}
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
              <span className="flex-1 text-soft">{s.category}</span>
              <span className="font-semibold">{formatCurrency(s.total)}</span>
            </button>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}

export default CategoryDonut;
