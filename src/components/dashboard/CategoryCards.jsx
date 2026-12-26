import { useNavigate } from "react-router-dom";
import { useCategories } from "../../context/CategoryContext";
import { formatCurrency } from "../../utils/format";

// categoryTotals: [{ category, total }], expenses: all expenses (used for the count)
function CategoryCards({ categoryTotals, expenses }) {
  const { categories } = useCategories();
  const navigate = useNavigate();

  return (
    <section className="mb-5">
      <h2 className="mb-1 text-base font-semibold">Categories</h2>
      <p className="mb-3 text-[13px] text-sub">
        Each category is shown as a whole here. Click one to open its own tab with all its expenses.
      </p>
      <div className="flex flex-wrap gap-3">
        {categories.map((cat) => {
          const total = categoryTotals.find((c) => c.category === cat.name)?.total || 0;
          const count = expenses.filter((e) => e.category === cat.name).length;
          return (
            <button
              key={cat.name}
              type="button"
              aria-label={`Open ${cat.name} tab`}
              onClick={() => navigate("/expenses", { state: { category: cat.name } })}
              className="min-w-[170px] flex-1 cursor-pointer rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-lg"
            >
              <div className="flex items-center gap-2 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: cat.color }} />
                {cat.name}
              </div>
              <div className="mt-2 text-[22px] font-bold">{formatCurrency(total)}</div>
              <div className="mt-0.5 text-xs text-sub">
                {count} {count === 1 ? "expense" : "expenses"}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default CategoryCards;
