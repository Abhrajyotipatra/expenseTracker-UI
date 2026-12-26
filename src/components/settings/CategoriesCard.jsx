import { useEffect, useState } from "react";
import { deleteCategory, getCategories } from "../../api/categoryApi";
import { getExpenses } from "../../api/expenseApi";
import { useCategories } from "../../context/CategoryContext";
import GlassCard from "../common/GlassCard";
import CategoryForm from "../categories/CategoryForm";

function CategoriesCard() {
  const { categories, reload } = useCategories();
  const [custom, setCustom] = useState([]); // custom ones with their ids, needed for delete
  const [expenses, setExpenses] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories().then((res) => setCustom(res.data));
    getExpenses({ limit: 1000 }).then((res) => setExpenses(res.data));
  }, [categories.length]);

  const handleDelete = async (name) => {
    const item = custom.find((c) => c.name === name);
    try {
      await deleteCategory(item._id);
      setError("");
      reload();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the category.");
    }
  };

  return (
    <GlassCard className="mt-5 max-w-[520px] p-6">
      <h2 className="mb-1 text-base font-semibold">Categories</h2>
      <p className="mb-4 text-[13px] text-sub">
        Add your own categories. They show up everywhere: Add Expense, Budget, Analytics.
      </p>

      {categories.map((c) => {
        const used = expenses.filter((e) => e.category === c.name).length;
        return (
          <div key={c.name} className="flex items-center justify-between gap-2.5 border-t border-[#243049] py-2.5">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
              {c.name}
              <span className="text-xs text-sub">
                {c.custom ? "Custom" : "Default"} · {used} {used === 1 ? "expense" : "expenses"}
              </span>
            </span>
            {c.custom && (
              <button
                type="button"
                aria-label={`Delete category ${c.name}`}
                onClick={() => handleDelete(c.name)}
                className="btn-ghost !text-danger"
              >
                Delete
              </button>
            )}
          </div>
        );
      })}
      {error && <p className="mt-2 text-[13px] text-danger">{error}</p>}

      <div className="mt-4">
        <CategoryForm />
      </div>
    </GlassCard>
  );
}

export default CategoriesCard;
