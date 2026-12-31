import { useEffect, useState } from "react";
import { getExpenses } from "../api/expenseApi";
import { useCategories } from "../context/CategoryContext";
import { useExpenseModal } from "../context/ExpenseModalContext";
import { PAYMENT_METHODS } from "../utils/constants";
import { dateKey, formatCurrency, formatDate } from "../utils/format";
import GlassCard from "../components/common/GlassCard";
import SpendingChart from "../components/analytics/SpendingChart";
import SpendingCalendar from "../components/analytics/SpendingCalendar";
import { AnalyticsSkeleton } from "../components/common/Skeletons";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PAY_COLORS = { UPI: "#22D3EE", Card: "#A78BFA", Cash: "#FBBF24", Bank: "#34D399" };
const DAY = 86400000;

const sum = (list) => list.reduce((total, e) => total + e.amount, 0);
const ts = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));

// the date range of the chosen period, and the range before it to compare with
const getPeriod = (period, today, earliest) => {
  const first = (offset) => dateKey(new Date(+today.slice(0, 4), +today.slice(5, 7) - 1 + offset, 1));
  const last = (offset) => dateKey(new Date(+today.slice(0, 4), +today.slice(5, 7) + offset, 0));
  if (period === "last") {
    return { start: first(-1), end: last(-1), prev: [first(-2), last(-2)], prevText: "the month before" };
  }
  if (period === "three") {
    return { start: first(-2), end: today, prev: [first(-5), last(-3)], prevText: "the 3 months before" };
  }
  if (period === "all") return { start: earliest, end: today, prev: null, prevText: "" };
  return { start: first(0), end: today, prev: [first(-1), first(-1).slice(0, 8) + today.slice(8)], prevText: "the same days last month" };
};

// one row: label, amount and a coloured bar
function BarRow({ label, note, amount, sub, percent, color }) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-2 text-soft">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
          {label}
          {note && <span className="text-xs text-sub">· {note}</span>}
        </span>
        <span className="font-semibold">{amount}</span>
      </div>
      <div className="h-2 rounded bg-[#243049]">
        <div className="h-2 rounded" style={{ width: `${percent}%`, background: color }} />
      </div>
      {sub && <div className="mt-1 text-xs text-sub">{sub}</div>}
    </div>
  );
}

function StatCard({ title, value, sub, color }) {
  return (
    <GlassCard className="min-w-[150px] flex-1 !rounded-[20px] p-4 md:min-w-[200px] md:p-5">
      <div className="text-sub">{title}</div>
      <div className="mt-1.5 text-[22px] font-bold md:text-[28px]" style={{ color }}>
        {value}
      </div>
      <div className="mt-1 text-[13px] text-sub">{sub}</div>
    </GlassCard>
  );
}

function Analytics() {
  const { version } = useExpenseModal();
  const { categories, getColor } = useCategories();
  const [all, setAll] = useState([]);
  const [period, setPeriod] = useState("this");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    getExpenses({ limit: 1000 })
      .then((res) => setAll(res.data.map((e) => ({ ...e, day: e.date.slice(0, 10) }))))
      .catch((err) => console.error(err))
      .finally(() => setReady(true));
  }, [version]);

  if (!ready) return <AnalyticsSkeleton />;

  const today = dateKey(new Date());
  const earliest = all.reduce((a, e) => (e.day < a ? e.day : a), today);
  const p = getPeriod(period, today, earliest);
  const inRange = (e, a, b) => e.day >= a && e.day <= b;
  const cur = all.filter((e) => inRange(e, p.start, p.end));
  const before = p.prev ? all.filter((e) => inRange(e, p.prev[0], p.prev[1])) : [];
  const curTotal = sum(cur);
  const beforeTotal = sum(before);
  const days = Math.max(1, Math.round((ts(p.end) - ts(p.start)) / DAY) + 1);
  const biggest = cur.reduce((a, e) => (!a || e.amount > a.amount ? e : a), null);

  // "Compared with before" card
  let change = "-";
  let changeSub = "Nothing earlier to compare with";
  let changeColor;
  if (p.prev && beforeTotal === 0) changeSub = `No expenses in ${p.prevText}`;
  if (p.prev && beforeTotal > 0) {
    const pct = Math.round(((curTotal - beforeTotal) / beforeTotal) * 100);
    change = (pct > 0 ? "+" : "") + pct + "%";
    changeSub = `${pct > 0 ? "More" : "Less"} than ${p.prevText} (${formatCurrency(beforeTotal)})`;
    changeColor = pct > 0 ? "#FCA5A5" : "#6EE7B7";
  }

  // chart: one bar per day (this / last month) or per month (3 months / all time)
  const daily = period === "this" || period === "last";
  let bars = [];
  if (daily) {
    const perDay = {};
    cur.forEach((e) => (perDay[e.day] = (perDay[e.day] || 0) + e.amount));
    const count = Math.round((ts(p.end) - ts(p.start)) / DAY) + 1;
    for (let i = 0; i < count; i++) {
      const d = new Date(ts(p.start) + i * DAY).toISOString().slice(0, 10);
      bars.push({ label: String(+d.slice(8)), full: formatDate(d), v: perDay[d] || 0 });
    }
  } else {
    const perMonth = {};
    cur.forEach((e) => (perMonth[e.day.slice(0, 7)] = (perMonth[e.day.slice(0, 7)] || 0) + e.amount));
    bars = Object.keys(perMonth)
      .sort()
      .map((k) => {
        const text = `${MONTH_NAMES[+k.slice(5) - 1]} ${k.slice(0, 4)}`;
        return { label: text, full: text, v: perMonth[k] };
      });
  }

  // category comparison
  const catRows = categories
    .map((c) => ({
      name: c.name,
      now: sum(cur.filter((e) => e.category === c.name)),
      was: sum(before.filter((e) => e.category === c.name)),
    }))
    .filter((r) => r.now > 0 || r.was > 0);
  const maxCat = Math.max(1, ...catRows.map((r) => r.now));

  // top items (same name added together)
  const groups = {};
  cur.forEach((e) => {
    const name = (e.description || e.category).trim();
    const key = name.toLowerCase();
    if (!groups[key]) groups[key] = { name, total: 0, times: 0, category: e.category };
    groups[key].total += e.amount;
    groups[key].times += 1;
  });
  const topItems = Object.values(groups).sort((a, b) => b.total - a.total).slice(0, 5);
  const maxItem = Math.max(1, ...topItems.map((i) => i.total));

  // payment methods
  const pays = PAYMENT_METHODS.map((name) => {
    const list = cur.filter((e) => (e.paymentMethod || "Cash") === name);
    return { name, total: sum(list), count: list.length };
  });
  const maxPay = Math.max(1, ...pays.map((x) => x.total));
  const allPay = sum(cur);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold">Analytics</h1>
          <p className="mt-1 text-sub">Where your money goes, and how it changes.</p>
        </div>
        <label className="w-[190px]">
          <span className="mb-1 block text-xs text-sub">Period</span>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="field">
            <option value="this">This month</option>
            <option value="last">Last month</option>
            <option value="three">Last 3 months</option>
            <option value="all">All time</option>
          </select>
        </label>
      </div>

      <div className="my-5 flex flex-wrap gap-4">
        <StatCard title="Average per day" value={formatCurrency(Math.round(curTotal / days))} sub={`over ${days} ${days === 1 ? "day" : "days"}`} />
        <StatCard
          title="Biggest expense"
          value={biggest ? formatCurrency(biggest.amount) : "₹0"}
          sub={biggest ? `${biggest.description || biggest.category} · ${formatDate(biggest.date)}` : "No expenses"}
        />
        <StatCard title="Expenses" value={String(cur.length)} sub={`Total ${formatCurrency(curTotal)}`} />
        <StatCard title="Compared with before" value={change} sub={changeSub} color={changeColor} />
      </div>

      <SpendingChart key={period} title={daily ? "Daily Spending" : "Monthly Spending"} bars={bars} daily={daily} />
      {cur.length === 0 && <p className="mb-5 text-sub">No expenses in this period.</p>}

      <SpendingCalendar expenses={all} />

      <div className="flex flex-wrap gap-5">
        <GlassCard className="min-w-[340px] flex-1 p-5">
          <h2 className="mb-0.5 text-base font-semibold">Category Comparison</h2>
          <p className="mb-4 text-[13px] text-sub">{p.prev ? `Compared with ${p.prevText}.` : "No earlier period to compare with."}</p>
          {catRows.map((r) => {
            const d = r.now - r.was;
            return (
              <BarRow
                key={r.name}
                label={r.name}
                amount={formatCurrency(r.now)}
                percent={Math.round((r.now / maxCat) * 100)}
                color={getColor(r.name)}
                sub={
                  p.prev
                    ? `${d === 0 ? "No change" : (d > 0 ? "▲ " : "▼ ") + formatCurrency(Math.abs(d))} · was ${formatCurrency(r.was)}`
                    : ""
                }
              />
            );
          })}
          {catRows.length === 0 && <p className="text-sub">No expenses in this period.</p>}
        </GlassCard>

        <GlassCard className="min-w-[340px] flex-1 p-5">
          <h2 className="mb-0.5 text-base font-semibold">Top Items</h2>
          <p className="mb-4 text-[13px] text-sub">The items you spent the most on.</p>
          {topItems.map((i) => (
            <BarRow
              key={i.name}
              label={i.name}
              note={`${i.times} ${i.times === 1 ? "time" : "times"}`}
              amount={formatCurrency(i.total)}
              percent={Math.round((i.total / maxItem) * 100)}
              color={getColor(i.category)}
            />
          ))}
          {topItems.length === 0 && <p className="text-sub">No expenses in this period.</p>}
        </GlassCard>
      </div>

      <GlassCard className="mt-5 p-5">
        <h2 className="mb-0.5 text-base font-semibold">Payment Methods</h2>
        <p className="mb-4 text-[13px] text-sub">How you paid in this period.</p>
        {pays.map((x) => (
          <BarRow
            key={x.name}
            label={x.name}
            amount={`${formatCurrency(x.total)} · ${allPay ? Math.round((x.total / allPay) * 100) : 0}%`}
            percent={Math.round((x.total / maxPay) * 100)}
            color={PAY_COLORS[x.name]}
            sub={`${x.count} ${x.count === 1 ? "expense" : "expenses"}`}
          />
        ))}
      </GlassCard>
    </>
  );
}

export default Analytics;
