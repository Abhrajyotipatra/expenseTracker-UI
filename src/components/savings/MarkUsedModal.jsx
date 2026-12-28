import { useState } from "react";
import { markGoalUsed } from "../../api/goalApi";
import { useCategories } from "../../context/CategoryContext";
import { formatCurrency } from "../../utils/format";

function MarkUsedModal({ goal, onClose, onDone }) {
  const { categories } = useCategories();
  const [asExpense, setAsExpense] = useState(true);
  const [category, setCategory] = useState("Shopping");
  const [error, setError] = useState("");

  const handleConfirm = async () => {
    try {
      await markGoalUsed(goal._id, { asExpense, category });
      onDone();
    } catch (err) {
      setError(err.response?.data?.message || "Could not mark the goal as used.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog" onClick={(e) => e.stopPropagation()}
        aria-modal="true"
        aria-labelledby="used-dialog-title"
        className="max-h-full w-full max-w-[480px] overflow-y-auto"
      >
        <h2 id="used-dialog-title" className="text-[22px] font-semibold">
          Mark goal as used
        </h2>

        <div className="mt-3 rounded-2xl border border-white/10 bg-panel p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          {error && <p className="mb-4 text-danger">{error}</p>}

          <p className="mb-5 text-soft">
            You used <span className="font-bold text-ink">{formatCurrency(goal.saved)}</span> from the goal{" "}
            <span className="font-bold text-ink">{goal.name}</span>.
          </p>

          <label className="mb-4 flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={asExpense}
              onChange={(e) => setAsExpense(e.target.checked)}
              className="h-[18px] w-[18px] accent-brand"
            />
            <span>Also add this as an expense</span>
          </label>

          <label className={`mb-6 block ${asExpense ? "" : "opacity-45"}`}>
            <span className="text-sm font-medium text-soft">Expense category</span>
            <select
              value={category}
              disabled={!asExpense}
              onChange={(e) => setCategory(e.target.value)}
              className="field mt-1.5"
            >
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex gap-3">
            <button type="button" onClick={handleConfirm} className="btn-primary">
              Confirm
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

export default MarkUsedModal;
