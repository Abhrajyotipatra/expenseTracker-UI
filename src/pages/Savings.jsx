import { useEffect, useState } from "react";
import { getGoals } from "../api/goalApi";
import { getIncome, updateIncome } from "../api/savingsApi";
import { getMonthly } from "../api/summaryApi";
import { useExpenseModal } from "../context/ExpenseModalContext";
import { formatCurrency, formatMonth } from "../utils/format";
import SavingsStats from "../components/savings/SavingsStats";
import SavingsByMonth from "../components/savings/SavingsByMonth";
import GoalCard from "../components/savings/GoalCard";
import CompletedGoalCard from "../components/savings/CompletedGoalCard";
import NewGoalModal from "../components/savings/NewGoalModal";
import MarkUsedModal from "../components/savings/MarkUsedModal";

function Savings() {
  const { version, refresh } = useExpenseModal();
  const [incomeInput, setIncomeInput] = useState("0");
  const [monthly, setMonthly] = useState([]);
  const [goals, setGoals] = useState([]);
  const [newGoalOpen, setNewGoalOpen] = useState(false);
  const [usingGoal, setUsingGoal] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [incomeRes, monthlyRes, goalsRes] = await Promise.all([getIncome(), getMonthly(), getGoals()]);
        setIncomeInput(String(incomeRes.data.monthlyIncome));
        setMonthly(monthlyRes.data.sort((a, b) => a.year - b.year || a.month - b.month));
        setGoals(goalsRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, [version]);

  const saveIncome = () => {
    updateIncome(Number(incomeInput) || 0).catch((err) => console.error(err));
  };

  const income = Number(incomeInput) || 0;
  const now = new Date();
  const spent = monthly.find((m) => m.year === now.getFullYear() && m.month === now.getMonth() + 1)?.total || 0;
  const saved = income - spent;
  const rate = income > 0 ? Math.round((saved / income) * 100) : 0;

  const activeGoals = goals.filter((g) => !g.completedOn);
  const completedGoals = goals.filter((g) => g.completedOn);
  const totalInGoals = goals.filter((g) => !g.usedOn).reduce((sum, g) => sum + g.saved, 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold">Savings</h1>
          <p className="mt-1 text-sub">Income minus spending, and the goals you are saving for.</p>
        </div>
        <button type="button" onClick={() => setNewGoalOpen(true)} className="btn-primary">
          + New Goal
        </button>
      </div>

      <SavingsStats
        incomeInput={incomeInput}
        onIncomeChange={setIncomeInput}
        onIncomeSave={saveIncome}
        spent={spent}
        saved={saved}
        rate={rate}
        monthLabel={formatMonth(now.getFullYear(), now.getMonth() + 1)}
      />

      <SavingsByMonth months={monthly} income={income} />

      <section className="mt-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold">Savings Goals</h2>
          <span className="text-[13px] text-sub">
            Total in goals: <span className="font-semibold text-ink">{formatCurrency(totalInGoals)}</span>
          </span>
        </div>
        {activeGoals.length === 0 && <p className="text-sub">No active goals. Click + New Goal to add one.</p>}
        <div className="flex flex-wrap gap-4">
          {activeGoals.map((g) => (
            <GoalCard key={g._id} goal={g} onChange={refresh} />
          ))}
        </div>
      </section>

      {completedGoals.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-base font-semibold">Completed Goals</h2>
          <div className="flex flex-wrap gap-4">
            {completedGoals.map((g) => (
              <CompletedGoalCard key={g._id} goal={g} onMarkUsed={setUsingGoal} onChange={refresh} />
            ))}
          </div>
        </section>
      )}

      {newGoalOpen && (
        <NewGoalModal
          onClose={() => setNewGoalOpen(false)}
          onSaved={() => {
            setNewGoalOpen(false);
            refresh();
          }}
        />
      )}

      {usingGoal && (
        <MarkUsedModal
          goal={usingGoal}
          onClose={() => setUsingGoal(null)}
          onDone={() => {
            setUsingGoal(null);
            refresh();
          }}
        />
      )}
    </>
  );
}

export default Savings;
