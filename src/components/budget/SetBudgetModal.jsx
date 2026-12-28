import { useState } from "react";
import { setBudget } from "../../api/budgetApi";
import { useCategories } from "../../context/CategoryContext";

function SetBudgetModal({ budgets, onClose, onSaved }) {
  const { categories } = useCategories();
  const [category, setCategory] = useState(categories[0].name);
  const [limit, setLimit] = useState(budgets[categories[0].name] ? String(budgets[categories[0].name]) : "");
  const [error, setError] = useState("");

  const handleCategory = (name) => {
    setCategory(name);
    setLimit(budgets[name] ? String(budgets[name]) : "");
  };

  const handleSave = async () => {
    if (!(Number(limit) > 0)) {
      setError("Enter a limit greater than 0.");
      return;
    }
    try {
      await setBudget(category, Number(limit));
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the limit.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" onClick={(e) => e.stopPropagation()} aria-modal="true" aria-labelledby="budget-dialog-title" className="max-h-full w-full max-w-[440px] overflow-y-auto">
        <h2 id="budget-dialog-title" className="text-[22px] font-semibold">
          Set budget
        </h2>
        <div className="mt-3 rounded-2xl border border-white/10 bg-panel p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          {error && <p className="mb-4 text-danger">{error}</p>}

          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Category</span>
            <select value={category} onChange={(e) => handleCategory(e.target.value)} className="field mt-1.5">
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="mb-6 block">
            <span className="text-sm font-medium text-soft">Monthly limit (₹)</span>
            <input type="number" min="0" value={limit} onChange={(e) => setLimit(e.target.value)} className="field mt-1.5" />
          </label>

          <div className="flex gap-3">
            <button type="button" onClick={handleSave} className="btn-primary">
              Save
            </button>
            <button type="button" onClick={onClose} className="btn-ghost !px-5 !py-2.5">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SetBudgetModal;
