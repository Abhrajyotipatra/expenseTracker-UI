import { useState } from "react";
import { createRecurring } from "../../api/recurringApi";
import { useCategories } from "../../context/CategoryContext";
import { PAYMENT_METHODS } from "../../utils/constants";

function NewRecurringModal({ onClose, onSaved }) {
  const { categories } = useCategories();
  const [form, setForm] = useState({ name: "", amount: "", category: "Bills", paymentMethod: "UPI", day: "1" });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    const day = parseInt(form.day, 10);
    if (!form.name.trim()) return setError("Enter a name.");
    if (!(Number(form.amount) > 0)) return setError("Enter an amount greater than 0.");
    if (!(day >= 1 && day <= 28)) return setError("Day must be between 1 and 28.");
    try {
      await createRecurring({
        name: form.name.trim(),
        amount: Number(form.amount),
        category: form.category,
        paymentMethod: form.paymentMethod,
        day,
      });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" onClick={(e) => e.stopPropagation()} aria-modal="true" aria-labelledby="recurring-dialog-title" className="max-h-full w-full max-w-[480px] overflow-y-auto">
        <h2 id="recurring-dialog-title" className="text-[22px] font-semibold">
          New Recurring Expense
        </h2>
        <div className="mt-3 rounded-2xl border border-white/10 bg-panel p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          {error && <p className="mb-4 text-danger">{error}</p>}

          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Name (e.g. Rent)</span>
            <input type="text" name="name" value={form.name} onChange={handleChange} className="field mt-1.5" />
          </label>
          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Amount (₹)</span>
            <input type="number" min="0" name="amount" value={form.amount} onChange={handleChange} className="field mt-1.5" />
          </label>
          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Category</span>
            <select name="category" value={form.category} onChange={handleChange} className="field mt-1.5">
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Payment method</span>
            <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange} className="field mt-1.5">
              {PAYMENT_METHODS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="mb-6 block">
            <span className="text-sm font-medium text-soft">Day of the month (1 to 28)</span>
            <input type="number" min="1" max="28" name="day" value={form.day} onChange={handleChange} className="field mt-1.5" />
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

export default NewRecurringModal;
