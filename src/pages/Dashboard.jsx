import { useEffect, useState } from "react";
import { getTotalSpent, getCategoryWise, getMonthly } from "../api/summaryApi";
import { getExpenses } from "../api/expenseApi";
import { getIncome } from "../api/savingsApi";
import { useAuth } from "../context/AuthContext";
import { useExpenseModal } from "../context/ExpenseModalContext";
import { formatMonth } from "../utils/format";
import StatCards from "../components/dashboard/StatCards";
import GlanceCards from "../components/dashboard/GlanceCards";
import CategoryCards from "../components/dashboard/CategoryCards";
import CategoryDonut from "../components/dashboard/CategoryDonut";
import MonthlyBars from "../components/dashboard/MonthlyBars";
import RecentExpenses from "../components/dashboard/RecentExpenses";
import { DashboardSkeleton } from "../components/common/Skeletons";

function Dashboard() {
  const { user } = useAuth();
  const { openAdd, version } = useExpenseModal();
  const [total, setTotal] = useState(0);
  const [categoryTotals, setCategoryTotals] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [income, setIncome] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [totalRes, categoryRes, monthlyRes, expensesRes, incomeRes] = await Promise.all([
          getTotalSpent(),
          getCategoryWise(),
          getMonthly(),
          getExpenses({ limit: 1000, sortBy: "date", order: "desc" }),
          getIncome(),
        ]);
        setTotal(totalRes.data.totalSpent);
        setCategoryTotals(categoryRes.data.sort((a, b) => b.total - a.total));
        setMonthly(monthlyRes.data.sort((a, b) => a.year - b.year || a.month - b.month));
        setExpenses(expensesRes.data);
        setIncome(incomeRes.data.monthlyIncome);
      } catch (err) {
        console.error(err);
      } finally {
        setReady(true);
      }
    };
    fetchData();
  }, [version]);

  if (!ready) return <DashboardSkeleton />;

  const now = new Date();
  const thisMonth =
    monthly.find((m) => m.year === now.getFullYear() && m.month === now.getMonth() + 1)?.total || 0;
  const months = monthly.map((m) => ({ label: formatMonth(m.year, m.month), total: m.total }));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold">Dashboard</h1>
          <p className="mt-1 text-sub">Welcome back, {user?.userName}</p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary hidden md:block">
          + Add Expense
        </button>
      </div>

      <StatCards
        total={total}
        count={expenses.length}
        thisMonth={thisMonth}
        monthLabel={formatMonth(now.getFullYear(), now.getMonth() + 1)}
        topCategory={categoryTotals[0]}
      />

      <GlanceCards expenses={expenses} income={income} />

      <CategoryCards categoryTotals={categoryTotals} expenses={expenses} />

      <div className="flex flex-wrap gap-5">
        <CategoryDonut data={categoryTotals} total={total} />
        <MonthlyBars months={months} />
      </div>

      <RecentExpenses expenses={expenses.slice(0, 5)} />
    </>
  );
}

export default Dashboard;
