import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { getExpenses } from "../../api/expenseApi";
import { dateKey, formatDate } from "../../utils/format";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const pad = (n) => String(n).padStart(2, "0");
const keyOf = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-sub">
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}

function Arrow({ dir, label, onClick }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-ink hover:bg-white/10">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
      </svg>
    </button>
  );
}

// a themed calendar instead of the browser's plain date box.
// value / onChange use "YYYY-MM-DD" (an empty string means no date).
function DatePicker({ value, onChange, title = "Choose a date", placeholder = "Select date", clearable = true, className = "" }) {
  const [open, setOpen] = useState(false);
  const todayKey = dateKey(new Date());
  const base = value || todayKey;
  const [view, setView] = useState({ y: +base.slice(0, 4), m: +base.slice(5, 7) - 1 });
  const [marked, setMarked] = useState({});

  const openPicker = () => {
    const b = value || todayKey;
    setView({ y: +b.slice(0, 4), m: +b.slice(5, 7) - 1 });
    setOpen(true);
  };

  // dots under the days that have expenses
  useEffect(() => {
    if (!open) return;
    let alive = true;
    const last = new Date(view.y, view.m + 1, 0).getDate();
    getExpenses({ startDate: keyOf(view.y, view.m, 1), endDate: keyOf(view.y, view.m, last), limit: 1000 })
      .then((res) => {
        if (!alive) return;
        const days = {};
        res.data.forEach((e) => (days[e.date.slice(0, 10)] = true));
        setMarked(days);
      })
      .catch(() => alive && setMarked({}));
    return () => {
      alive = false;
    };
  }, [open, view.y, view.m]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const pick = (v) => {
    onChange(v);
    setOpen(false);
  };

  const move = (delta) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  const lead = (new Date(view.y, view.m, 1).getDay() + 6) % 7; // week starts on Monday
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(lead).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)];
  const big = value
    ? new Date(+value.slice(0, 4), +value.slice(5, 7) - 1, +value.slice(8, 10)).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : "No date selected";

  return (
    <>
      <button type="button" onClick={openPicker} className={`field flex cursor-pointer items-center justify-between gap-2 text-left ${value ? "" : "!text-sub"} ${className}`}>
        <span>{value ? formatDate(value) : placeholder}</span>
        <CalendarIcon />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050814]/65 p-4 backdrop-blur-sm" onClick={(e) => { e.stopPropagation(); setOpen(false); }}>
            <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="sheet-in w-full max-w-[340px]">
              <h2 className="sr-only">{title}</h2>
              <div className="rounded-[22px] border border-white/15 bg-panel px-4 pt-[18px] pb-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
                <div className="px-1.5 text-xs font-semibold tracking-wide text-sub uppercase">{title}</div>
                <div className="mt-0.5 px-1.5 text-[22px] font-bold text-white">{big}</div>

                <div className="mt-3.5 mb-2 flex items-center justify-between">
                  <Arrow dir="left" label="Previous month" onClick={() => move(-1)} />
                  <span className="text-[15px] font-semibold">
                    {MONTHS[view.m]} {view.y}
                  </span>
                  <Arrow dir="right" label="Next month" onClick={() => move(1)} />
                </div>

                <div className="grid grid-cols-7 gap-y-0.5">
                  {WEEK.map((w) => (
                    <div key={w} className="py-1.5 text-center text-xs text-sub">
                      {w}
                    </div>
                  ))}
                  {cells.map((d, i) => {
                    if (!d) return <span key={`b${i}`} />;
                    const k = keyOf(view.y, view.m, d);
                    const sel = k === value;
                    return (
                      <button key={k} type="button" aria-label={`${d} ${MONTHS[view.m]} ${view.y}`} aria-pressed={sel} onClick={() => pick(k)} className={`dpday ${sel ? "dpday-sel" : ""} ${k === todayKey && !sel ? "dpday-today" : ""}`}>
                        <span>{d}</span>
                        <span className="h-1 w-1 rounded-full" style={{ background: marked[k] ? (sel ? "#fff" : "var(--t-nf)") : "transparent" }} />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-white/10 px-1.5 pt-2.5">
                  {clearable ? (
                    <button type="button" onClick={() => pick("")} className="cursor-pointer py-1.5 text-sm font-semibold text-sub">
                      Clear
                    </button>
                  ) : (
                    <span />
                  )}
                  <span className="flex items-center gap-1.5 text-xs text-sub">
                    <span className="h-1 w-1 rounded-full bg-accent" />
                    has expenses
                  </span>
                  <button type="button" onClick={() => pick(todayKey)} className="cursor-pointer py-1.5 text-sm font-semibold text-accent">
                    Today
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export default DatePicker;
