import GlassCard from "../common/GlassCard";
import { useCategories } from "../../context/CategoryContext";
import { formatCurrency } from "../../utils/format";

// data: [{ category, total }] sorted from biggest to smallest
function CategoryDonut({ data, total }) {
  const { getColor } = useCategories();
  // build the conic-gradient: each category gets a slice of the circle
  const slices = data.map((item, i) => {
    const before = data.slice(0, i).reduce((sum, d) => sum + d.total, 0);
    const start = total ? (before / total) * 100 : 0;
    const end = total ? ((before + item.total) / total) * 100 : 0;
    return `${getColor(item.category)} ${start}% ${end}%`;
  });
  const background = slices.length ? `conic-gradient(${slices.join(",")})` : "#243049";

  return (
    <GlassCard className="min-w-[340px] flex-1 p-5">
      <h2 className="mb-4 text-base font-semibold">Category-wise Spending</h2>
      <div className="flex flex-wrap items-center gap-6">
        <div className="relative h-[170px] w-[170px] shrink-0 rounded-full" style={{ background }}>
          <div className="absolute inset-[34px] flex flex-col items-center justify-center rounded-full bg-[#101735]">
            <span className="text-xs text-sub">Total</span>
            <span className="text-[15px] font-bold">{formatCurrency(total)}</span>
          </div>
        </div>
        <div className="flex min-w-[140px] flex-1 flex-col gap-2.5">
          {data.map((item) => (
            <div key={item.category} className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: getColor(item.category) }}
              />
              <span className="flex-1 text-soft">{item.category}</span>
              <span className="font-semibold">{formatCurrency(item.total)}</span>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}

export default CategoryDonut;
