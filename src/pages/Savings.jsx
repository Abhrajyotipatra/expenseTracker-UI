import { useEffect, useState } from "react";
import { getGoals } from "../api/goalApi";
import { getAccounts, getIncomes, updateIncome } from "../api/savingsApi";
import { getMonthly } from "../api/summaryApi";
import { useExpenseModal } from "../context/ExpenseModalContext";
import { formatCurrency, formatMonth } from "../utils/format";
import { incomeOf, monthKey } from "../utils/savings";
import SavingsStats from "../components/savings/SavingsStats";
import SavingsByMonth from "../components/savings/SavingsByMonth";
import MySavings from "../components/savings/MySavings";
import GoalCard from "../components/savings/GoalCard";
import CompletedGoalCard from "../components/savings/CompletedGoalCard";
import NewGoalModal from "../components/savings/NewGoalModal";
import MarkUsedModal from "../components/savings/MarkUsedModal";
import { SavingsSkeleton } from "../components/common/Skeletons";

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Savings() {
  const { version, refresh } = useExpenseModal();
  const now = new Date();
  const thisMonth = monthKey(now.getFullYear(), now.getMonth() + 1);
  const [month, setMonth] = useState(thisMonth);
  const [incomes, setIncomes] = useState({ legacy: 0, items: [] });
  const [incomeInput, setIncomeInput] = useState("0");
  const [monthly, setMonthly] = useState([]);
  const [goals, setGoals] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [newGoalOpen, setNewGoalOpen] = useState(false);
  const [usingGoal, setUsingGoal] = useState(null);
  const [ready, setReady] = useState(false);

  const fetchAccounts = () => getAccounts().then((res) => setAccounts(res.data)).catch((err) => console.error(err));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [incomesRes, monthlyRes, goalsRes, accountsRes] = await Promise.all([getIncomes(), getMonthly(), getGoals(), getAccounts()]);
        setIncomes(incomesRes.data);
        setMonthly(monthlyRes.data.sort((a, b) => a.year - b.year || a.month - b.month));
        setGoals(goalsRes.data);
        setAccounts(accountsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setReady(true);
      }
    };
    fetchData();
  }, [version]);

  const found = incomeOf(incomes.items, incomes.legacy, month);

  // the box shows the income of the month that is open
  useEffect(() => {
    setIncomeInput(String(found.amount));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, incomes]);

  if (!ready) return <SavingsSkeleton />;

  const saveIncome = async () => {
    const value = Number(incomeInput) || 0;
    if (found.own && value === found.amount) return;
    try {
      await updateIncome(value, month);
      const res = await getIncomes();
      setIncomes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // months to pick from: every month that has spending, and this month
  const monthList = [...new Set([...monthly.map((m) => monthKey(m.year, m.month)), thisMonth])].sort();
  const at = monthList.indexOf(month);
  const [year, num] = month.split("-").map(Number);
  const incomeFor = (key) => incomeOf(incomes.items, incomes.legacy, key).amount;

  const income = Number(incomeInput) || 0;
  const spent = monthly.find((m) => m.year === year && m.month === num)?.total || 0;
  const saved = income - spent;
  const rate = income > 0 ? Math.round((saved / income) * 100) : 0;
  const incomeNote = found.own
    ? { own: true, text: `Changes only ${formatMonth(year, num)}. Other months stay the same.` }
    : { own: false, text: found.from ? `Auto-filled from ${formatMonth(+found.from.slice(0, 4), +found.from.slice(5))}. Edit to set this month.` : "Not set for this month. Type your income to set it." };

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
        monthLabel={formatMonth(year, num)}
        monthShort={SHORT[num - 1]}
        onPrev={() => setMonth(monthList[at - 1])}
        onNext={() => setMonth(monthList[at + 1])}
        hasPrev={at > 0}
        hasNext={at < monthList.length - 1}
        incomeInput={incomeInput}
        onIncomeChange={setIncomeInput}
        onIncomeSave={saveIncome}
        incomeNote={incomeNote}
        spent={spent}
        saved={saved}
        rate={rate}
      />

      <SavingsByMonth months={monthly} incomeFor={incomeFor} selected={month} onPick={setMonth} />

      <MySavings
        accounts={accounts}
        goalsTotal={totalInGoals}
        quick={{ label: SHORT[num - 1], amount: Math.max(0, saved), note: `${formatMonth(year, num)} saved money` }}
        onChange={fetchAccounts}
      />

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
