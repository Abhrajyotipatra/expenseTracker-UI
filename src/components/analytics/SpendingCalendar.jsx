import { useState } from "react";
import GlassCard from "../common/GlassCard";
import Tip from "../common/Tip";
import { useTip } from "../../utils/useTip";
import { useCategories } from "../../context/CategoryContext";
import { dateKey, formatCurrency, formatDate } from "../../utils/format";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const mix = (c1, c2, f) => c1.map((x, i) => Math.round(x + (c2[i] - x) * f));

// green (little) -> amber -> red (the month's highest day)
const heat = (v, max) => {
  const a = Math.sqrt(v / max);
  const rgb = a < 0.5 ? mix([16, 185, 129], [245, 158, 11], a / 0.5) : mix([245, 158, 11], [239, 68, 68], (a - 0.5) / 0.5);
  return `rgba(${rgb.join(",")},0.55)`;
};

// expenses: all expenses
function SpendingCalendar({ expenses }) {
  const { getColor } = useCategories();
  const today = dateKey(new Date());
  const [cursor, setCursor] = useState({ y: new Date().getFullYear(), m: new Date().getMonth() });
  const [selected, setSelected] = useState(today);
  const { hot, bind } = useTip();

  const pad = (n) => String(n).padStart(2, "0");
  const prefix = `${cursor.y}-${pad(cursor.m + 1)}`;
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const lead = (new Date(cursor.y, cursor.m, 1).getDay() + 6) % 7; // week starts on Monday

  const dayTotals = {};
  expenses.forEach((e) => {
    const d = e.date.slice(0, 10);
    if (d.startsWith(prefix)) dayTotals[d] = (dayTotals[d] || 0) + e.amount;
  });
  const max = Math.max(1, ...Object.values(dayTotals));
  const monthTotal = Object.values(dayTotals).reduce((sum, v) => sum + v, 0);

  const dayList = expenses.filter((e) => e.date.slice(0, 10) === selected);
  const dayTotal = dayList.reduce((sum, e) => sum + e.amount, 0);

  const move = (step) => {
    const d = new Date(cursor.y, cursor.m + step, 1);
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
  };

  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(<div key={`blank-${i}`} />);
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${prefix}-${pad(d)}`;
    const v = dayTotals[key] || 0;
    const isSelected = selected === key;
    const col = (lead + d - 1) % 7;
    const on = hot === key;
    cells.push(
      <button
        key={key}
        type="button"
        {...bind(key)}
        aria-pressed={isSelected}
        aria-label={`${formatDate(key)} · ${v ? formatCurrency(v) : "no expenses"}`}
        onClick={() => {
          setSelected(key);
          bind(key).onClick();
        }}
        className={`relative flex min-h-[54px] cursor-pointer flex-col items-center justify-center rounded-lg border p-1 ${on ? "z-[6]" : ""}`}
        style={{
          background: v ? heat(v, max) : "rgba(255,255,255,0.03)",
          borderColor: isSelected ? "var(--t-nf)" : key === today ? "rgba(147,197,253,0.55)" : "rgba(255,255,255,0.06)",
        }}
      >
        <span className="text-[13px]" style={{ color: key > today ? "#475569" : v ? "#F1F5F9" : "#94A3B8" }}>
          {d}
        </span>
        <span className="text-[11px] text-slate-100">{v ? (v >= 1000 ? Math.round(v / 100) / 10 + "k" : v) : ""}</span>
        <Tip show={on} label={formatDate(key)} value={v ? formatCurrency(v) : "No expenses"} edge={col === 0 ? "left" : col === 6 ? "right" : "center"} style={{ left: "50%", bottom: "calc(100% + 8px)" }} />
      </button>
    );
  }

  return (
    <GlassCard className="mb-5 p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Calendar</h2>
          <p className="mt-0.5 text-[13px] text-sub">Green = little spent, red = a lot. Click a day to see its expenses.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button type="button" aria-label="Previous month" onClick={() => move(-1)} className="btn-ghost">
            ‹
          </button>
          <span className="min-w-[120px] text-center font-semibold">
            {MONTHS[cursor.m]} {cursor.y}
          </span>
          <button type="button" aria-label="Next month" onClick={() => move(1)} className="btn-ghost">
            ›
          </button>
        </div>
      </div>
      <p className="mb-3 text-[13px] text-soft">Month total: {formatCurrency(monthTotal)}</p>

      <div className="flex flex-wrap gap-5">
        <div className="min-w-[300px] flex-[2]">
          <div className="mb-1.5 grid grid-cols-7 gap-1.5">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((h) => (
              <div key={h} className="text-center text-xs text-sub">
                {h}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">{cells}</div>
          <div className="mt-3 flex items-center gap-2 text-xs text-sub">
            Less spent
            <span className="h-2.5 w-[120px] rounded" style={{ background: "linear-gradient(90deg, rgb(16,185,129), rgb(245,158,11), rgb(239,68,68))" }} />
            More spent
          </div>
        </div>

        <div className="min-w-[220px] flex-1 rounded-xl bg-white/[0.04] p-4">
          <div className="font-semibold">{formatDate(selected)}</div>
          <div className="mt-0.5 mb-3 text-[13px] text-sub">
            {dayList.length
              ? `${dayList.length} ${dayList.length === 1 ? "expense" : "expenses"} · ${formatCurrency(dayTotal)}`
              : "Nothing spent"}
          </div>
          {dayList.length === 0 && <p className="text-[13px] text-sub">No expenses on this day.</p>}
          {dayList.map((e) => (
            <div key={e._id} className="flex items-center justify-between gap-2.5 border-t border-[#243049] py-2">
              <span className="flex min-w-0 items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: getColor(e.category) }} />
                <span className="min-w-0">
                  <div className="truncate text-sm">{e.description || e.category}</div>
                  <div className="text-xs text-sub">{e.category}</div>
                </span>
              </span>
              <span className="font-semibold">{formatCurrency(e.amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}

export default SpendingCalendar;
