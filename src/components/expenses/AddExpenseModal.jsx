import { useEffect, useState } from "react";
import { createExpense, getExpenses, updateExpense } from "../../api/expenseApi";
import { useExpenseModal } from "../../context/ExpenseModalContext";
import { useCategories } from "../../context/CategoryContext";
import { PAYMENT_METHODS } from "../../utils/constants";
import NewCategoryModal from "../categories/NewCategoryModal";
import DatePicker from "../common/DatePicker";
import { dateKey } from "../../utils/format";

const today = () => dateKey(new Date());
const emptyForm = () => ({ amount: "", category: "Food", date: today(), description: "", paymentMethod: "UPI" });

function AddExpenseModal() {
  const { open, expense, close, refresh } = useExpenseModal();
  const [form, setForm] = useState(emptyForm());
  const [items, setItems] = useState([]); // item names already used in the selected category
  const [error, setError] = useState("");
  const [newCategory, setNewCategory] = useState(false);
  const { categories } = useCategories();

  // fill the form each time the popup opens
  useEffect(() => {
    if (!open) return;
    setError("");
    if (expense) {
      setForm({
        amount: String(expense.amount),
        category: expense.category,
        date: expense.date.slice(0, 10),
        description: expense.description || "",
        paymentMethod: expense.paymentMethod || "Cash",
      });
    } else {
      setForm(emptyForm());
    }
  }, [open, expense]);

  // suggestions for the Item field
  useEffect(() => {
    if (!open) return;
    getExpenses({ category: form.category, limit: 1000 })
      .then((res) => {
        const names = res.data.map((e) => e.description).filter(Boolean);
        setItems([...new Set(names)]);
      })
      .catch((err) => console.error(err));
  }, [open, form.category]);

  if (!open) return null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!(Number(form.amount) > 0)) {
      setError("Enter an amount greater than 0.");
      return;
    }
    if (!form.date) {
      setError("Pick a date.");
      return;
    }
    const data = {
      amount: Number(form.amount),
      category: form.category,
      date: form.date,
      description: form.description.trim(),
      paymentMethod: form.paymentMethod,
    };
    try {
      if (expense) {
        await updateExpense(expense._id, data);
      } else {
        await createExpense(data);
      }
      refresh();
      close();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the expense.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm" onClick={close}>
      <div
        role="dialog" onClick={(e) => e.stopPropagation()}
        aria-modal="true"
        aria-labelledby="expense-dialog-title"
        className="max-h-full w-full max-w-[480px] overflow-y-auto"
      >
        <h2 id="expense-dialog-title" className="text-[22px] font-semibold">
          {expense ? "Edit Expense" : "Add Expense"}
        </h2>

        <div className="mt-3 rounded-2xl border border-white/10 bg-panel p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          {error && <p className="mb-4 text-danger">{error}</p>}

          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Amount (₹)</span>
            <input
              type="number"
              min="0"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              className="field mt-1.5"
            />
          </label>

          <label className="mb-4 block">
            <span className="flex items-center justify-between text-sm font-medium text-soft">
              Category (the group it belongs to)
              <button type="button" onClick={() => setNewCategory(true)} className="cursor-pointer text-[13px] text-accent underline">
                + New category
              </button>
            </span>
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

          <div className="mb-4 block">
            <span className="text-sm font-medium text-soft">Date</span>
            <DatePicker className="mt-1.5" title="Expense date" clearable={false} value={form.date} onChange={(v) => setForm({ ...form, date: v || today() })} />
          </div>

          <label className="mb-6 block">
            <span className="text-sm font-medium text-soft">Item (e.g. Chicken kebab)</span>
            <input
              type="text"
              name="description"
              list="item-suggestions"
              value={form.description}
              onChange={handleChange}
              className="field mt-1.5"
            />
            <datalist id="item-suggestions">
              {items.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </label>

          <div className="flex gap-3">
            <button type="button" onClick={handleSave} className="btn-primary">
              {expense ? "Save Changes" : "Save Expense"}
            </button>
            <button type="button" onClick={close} className="btn-ghost !px-5 !py-2.5">
              Cancel
            </button>
          </div>
        </div>
      </div>
      {newCategory && (
        <NewCategoryModal
          onClose={() => setNewCategory(false)}
          onAdded={(name) => setForm((f) => ({ ...f, category: name }))}
        />
      )}
    </div>
  );
}

export default AddExpenseModal;
