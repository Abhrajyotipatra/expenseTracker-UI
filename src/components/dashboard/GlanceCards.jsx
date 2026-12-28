import GlassCard from "../common/GlassCard";
import { formatCurrency, dateKey } from "../../utils/format";

const sum = (list) => list.reduce((total, e) => total + e.amount, 0);
const money = (n) => (n < 0 ? "-" : "") + formatCurrency(Math.abs(n));

// Income vs Spent, Month-end forecast, Compared with last month
// expenses: all expenses, income: monthly income from Savings
function GlanceCards({ expenses, income }) {
  const now = new Date();
  const dayN = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const monthName = now.toLocaleString("en-GB", { month: "short" });
  const prevMonthName = new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleString("en-GB", { month: "short" });

  const thisStart = dateKey(new Date(now.getFullYear(), now.getMonth(), 1));
  const prevStart = dateKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const prevSameEnd = dateKey(new Date(now.getFullYear(), now.getMonth() - 1, dayN));
  const day = (e) => e.date.slice(0, 10);

  const monthList = expenses.filter((e) => day(e) >= thisStart);
  const monthSpent = sum(monthList);
  const prevSame = sum(expenses.filter((e) => day(e) >= prevStart && day(e) <= prevSameEnd));
  const biggest = monthList.reduce((a, e) => (!a || e.amount > a.amount ? e : a), null);

  const left = income - monthSpent;
  const usedPct = income > 0 ? Math.min(100, Math.round((monthSpent / income) * 100)) : 100;
  const forecast = Math.round((monthSpent / dayN) * daysInMonth);
  const diff = forecast - income;
  const changePct = prevSame > 0 ? Math.round(((monthSpent - prevSame) / prevSame) * 100) : null;

  return (
    <div className="mb-5 flex flex-wrap gap-4">
      <GlassCard className="min-w-[260px] flex-1 p-5">
        <div className="text-sub">Income vs Spent · this month</div>
        <div className="mt-1.5 text-[28px] font-bold" style={{ color: left < 0 ? "#FCA5A5" : "#6EE7B7" }}>
          {money(left)}
        </div>
        <div className="text-[13px] text-sub">left to spend</div>
        <div className="mt-3 h-2 rounded bg-[#243049]">
          <div className="h-2 rounded" style={{ width: `${usedPct}%`, background: left < 0 ? "#EF4444" : "rgb(var(--t-g1))" }} />
        </div>
        <div className="mt-2 flex justify-between text-[13px] text-soft">
          <span>Income {formatCurrency(income)}</span>
          <span>Spent {formatCurrency(monthSpent)}</span>
        </div>
      </GlassCard>

      <GlassCard className="min-w-[260px] flex-1 p-5">
        <div className="text-sub">Month-end forecast</div>
        <div className="mt-1.5 text-[28px] font-bold">{formatCurrency(forecast)}</div>
        <div className="mt-1 text-[13px] text-sub">
          At this pace, based on {dayN} days of spending in {monthName}
        </div>
        <div className="mt-2.5 text-[13px] font-semibold" style={{ color: income > 0 && diff > 0 ? "#FCA5A5" : "#6EE7B7" }}>
          {income > 0
            ? diff > 0
              ? `${formatCurrency(diff)} more than your income`
              : `${formatCurrency(-diff)} less than your income`
            : "Set your income in Savings to compare"}
        </div>
      </GlassCard>

      <GlassCard className="min-w-[260px] flex-1 p-5">
        <div className="text-sub">Compared with last month</div>
        <div
          className="mt-1.5 text-[28px] font-bold"
          style={{ color: changePct === null ? undefined : changePct > 0 ? "#FCA5A5" : "#6EE7B7" }}
        >
          {changePct === null ? "-" : (changePct > 0 ? "+" : "") + changePct + "%"}
        </div>
        <div className="mt-1 text-[13px] text-sub">
          vs {formatCurrency(prevSame)} in the same days of {prevMonthName}
        </div>
        {biggest && (
          <div className="mt-2.5 text-[13px] text-soft">
            Biggest: {formatCurrency(biggest.amount)} {biggest.description || biggest.category}
          </div>
        )}
      </GlassCard>
    </div>
  );
}

export default GlanceCards;
