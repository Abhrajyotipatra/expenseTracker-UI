import { Link } from "react-router-dom";
import GlassCard from "../common/GlassCard";
import { useCategories } from "../../context/CategoryContext";
import { formatCurrency, formatDate } from "../../utils/format";

function RecentExpenses({ expenses }) {
  const { getColor } = useCategories();
  return (
    <GlassCard className="mt-5 p-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-semibold">Recent Expenses</h2>
        <Link to="/expenses" className="font-semibold text-accent underline">
          View all
        </Link>
      </div>
      {expenses.length === 0 && <p className="py-3 text-sub">No expenses yet.</p>}
      {expenses.map((e) => (
        <div key={e._id} className="flex items-center justify-between gap-3 border-t border-[#243049] py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-semibold">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: getColor(e.category) }} />
              {e.category}
            </div>
            <div className="mt-0.5 text-[13px] text-sub">
              {e.description || "No description"} · {formatDate(e.date)}
            </div>
          </div>
          <div className="font-semibold">{formatCurrency(e.amount)}</div>
        </div>
      ))}
    </GlassCard>
  );
}

export default RecentExpenses;
