import { useEffect, useState } from "react";
import { getBudgets, removeBudget, setBudget } from "../api/budgetApi";
import { getExpenses } from "../api/expenseApi";
import { useCategories } from "../context/CategoryContext";
import { useExpenseModal } from "../context/ExpenseModalContext";
import { formatCurrency, formatMonth, monthRange } from "../utils/format";
import GlassCard from "../components/common/GlassCard";
import BudgetCard from "../components/budget/BudgetCard";
import SetBudgetModal from "../components/budget/SetBudgetModal";
import { BudgetSkeleton } from "../components/common/Skeletons";

function Budget() {
  const { categories } = useCategories();
  const { version } = useExpenseModal();
  const [budgets, setBudgets] = useState({}); // { Food: 5000 }
  const [monthExpenses, setMonthExpenses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [ready, setReady] = useState(false);

  const now = new Date();

  const load = () => {
    const { start, end } = monthRange(new Date());
    Promise.all([getBudgets(), getExpenses({ startDate: start, endDate: end, limit: 1000 })])
      .then(([budgetRes, expenseRes]) => {
        const map = {};
        budgetRes.data.forEach((b) => (map[b.category] = b.limit));
        setBudgets(map);
        setMonthExpenses(expenseRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setReady(true));
  };

  useEffect(load, [version]);

  if (!ready) return <BudgetSkeleton />;

  const rows = categories.map((c) => ({
    ...c,
    spent: monthExpenses.filter((e) => e.category === c.name).reduce((sum, e) => sum + e.amount, 0),
    limit: budgets[c.name] || 0,
  }));
  const withLimit = rows.filter((r) => r.limit > 0);
  const totalLimit = withLimit.reduce((sum, r) => sum + r.limit, 0);
  const totalSpent = withLimit.reduce((sum, r) => sum + r.spent, 0);
  const left = totalLimit - totalSpent;
  const totalPct = totalLimit ? totalSpent / totalLimit : 0;
  const totalColor = totalSpent > totalLimit ? "#EF4444" : totalPct >= 0.8 ? "#F59E0B" : "#10B981";
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
  const overList = withLimit.filter((r) => r.spent > r.limit);
  const alertText = overList.map((r) => `${r.name} is over budget by ${formatCurrency(r.spent - r.limit)}`).join(" · ");

  const handleSave = (category) => async (limit) => {
    await setBudget(category, limit);
    load();
  };

  const handleRemove = (category) => async () => {
    await removeBudget(category);
    load();
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold">Budget</h1>
          <p className="mt-1 text-sub">Set a monthly limit for each category. Limits reset every month.</p>
        </div>
        <button type="button" onClick={() => setShowModal(true)} className="btn-primary">
          Set budget
        </button>
      </div>

      {alertText && (
        <div role="alert" className="mt-4 rounded-xl border border-red-500/45 bg-red-700/25 px-4 py-3 text-danger">
          {alertText}
        </div>
      )}

      <GlassCard className="mt-5 !rounded-[20px] p-[22px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <div>
            <div className="text-sub">Total budget</div>
            <div className="text-[28px] font-bold">{formatCurrency(totalLimit)}</div>
          </div>
          <div>
            <div className="text-sub">Spent (budgeted categories)</div>
            <div className="text-[28px] font-bold">{formatCurrency(totalSpent)}</div>
          </div>
          <div>
            <div className="text-sub">Left</div>
            <div className="text-[28px] font-bold" style={{ color: left < 0 ? "#FCA5A5" : "#6EE7B7" }}>
              {left < 0 ? "-" : ""}
              {formatCurrency(Math.abs(left))}
            </div>
          </div>
        </div>
        <div className="mt-4 h-2.5 rounded-[5px] bg-[#243049]">
          <div className="h-2.5 rounded-[5px]" style={{ width: `${Math.min(100, Math.round(totalPct * 100))}%`, background: totalColor }} />
        </div>
        <div className="mt-2 text-[13px] text-sub">
          {daysLeft} days left in {formatMonth(now.getFullYear(), now.getMonth() + 1)}
        </div>
      </GlassCard>

      <div className="mt-5 flex flex-wrap gap-4">
        {rows.map((r) => (
          <BudgetCard
            key={r.name}
            name={r.name}
            color={r.color}
            spent={r.spent}
            limit={r.limit}
            onSave={handleSave(r.name)}
            onRemove={handleRemove(r.name)}
          />
        ))}
      </div>

      {showModal && (
        <SetBudgetModal
          budgets={budgets}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            load();
          }}
        />
      )}
    </>
  );
}

export default Budget;
