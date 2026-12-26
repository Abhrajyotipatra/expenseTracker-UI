import { createExpense, deleteExpense } from "../../api/expenseApi";
import { useExpenseModal } from "../../context/ExpenseModalContext";
import { useCategories } from "../../context/CategoryContext";
import { useToast } from "../../context/ToastContext";
import { formatCurrency, formatDate } from "../../utils/format";

function ExpenseRow({ expense }) {
  const { openEdit, refresh } = useExpenseModal();
  const { getColor } = useCategories();
  const { showToast } = useToast();
  const title = expense.description || "No name";

  const handleDelete = async () => {
    try {
      await deleteExpense(expense._id);
      refresh();
      showToast(`Deleted "${title}"`, undoDelete);
    } catch (err) {
      console.error(err);
    }
  };

  // put the same expense back
  const undoDelete = async () => {
    try {
      await createExpense({
        amount: expense.amount,
        category: expense.category,
        date: expense.date.slice(0, 10),
        description: expense.description,
        paymentMethod: expense.paymentMethod,
      });
      refresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#243049] px-5 py-3.5">
      <div className="min-w-[200px] flex-1">
        <div className="flex items-center gap-2 font-semibold">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: getColor(expense.category) }} />
          {title}
        </div>
        <div className="mt-0.5 text-[13px] text-sub">
          {expense.category} · {formatDate(expense.date)} · {expense.paymentMethod || "Cash"}
          {expense.isRecurring && (
            <span className="ml-2 rounded-full bg-violet-500/25 px-2 py-0.5 text-[11px] text-violet-300">Recurring</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="min-w-20 text-right font-semibold">{formatCurrency(expense.amount)}</span>
        <button type="button" aria-label={`Edit ${title}`} onClick={() => openEdit(expense)} className="btn-ghost">
          Edit
        </button>
        <button
          type="button"
          aria-label={`Delete ${title}`}
          onClick={handleDelete}
          className="btn-ghost !text-danger"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default ExpenseRow;
