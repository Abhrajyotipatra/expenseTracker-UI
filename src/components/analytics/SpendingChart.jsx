import { useState } from "react";
import GlassCard from "../common/GlassCard";
import { formatCurrency } from "../../utils/format";

// round the top of the chart up to a "nice" number so grid lines look clean
const niceMax = (m) => {
  const pow = Math.pow(10, Math.floor(Math.log10(m)));
  return [1, 1.2, 1.6, 2, 2.4, 2.8, 3.2, 4, 4.8, 6, 8, 10].find((x) => x >= m / pow - 1e-9) * pow;
};
const kLabel = (v) => (v === 0 ? "₹0" : v >= 1000 ? "₹" + Math.round(v / 100) / 10 + "k" : "₹" + v);

// bars: [{ label, full, v }]
function SpendingChart({ title, bars, daily }) {
  const [type, setType] = useState("line");

  const max = Math.max(1, ...bars.map((b) => b.v));
  const best = bars.find((b) => b.v === max && b.v > 0);
  const axisMax = niceMax(max);
  const showAmounts = bars.length <= 6;
  const xOf = (i) => (bars.length > 1 ? 3 + (i / (bars.length - 1)) * 94 : 50);
  const pts = bars.map((b, i) => `${xOf(i).toFixed(2)},${(100 - (b.v / axisMax) * 100).toFixed(2)}`);
  const area = bars.length
    ? `M${pts[0]} L${pts.join(" L")} L${xOf(bars.length - 1).toFixed(2)},100 L${xOf(0).toFixed(2)},100 Z`
    : "";

  return (
    <GlassCard className="mb-5 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
          <h2 className="text-base font-semibold">{title}</h2>
          <div className="flex gap-1.5">
            {[["line", "Line"], ["bar", "Bar"]].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={type === key}
                onClick={() => setType(key)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-[13px] ${
                  type === key ? "border-bright bg-nb text-accent" : "border-white/10 bg-white/5 text-soft"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <span className="text-[13px] text-soft">
          {best ? `Highest: ${best.full} · ${formatCurrency(best.v)}` : "No expenses in this period"}
        </span>
      </div>

      {type === "line" && (
        <>
          <div className="relative mt-6 ml-[46px] mr-2 h-[200px]">
            {[0, 25, 50, 75, 100].map((p) => (
              <div key={p}>
                <div aria-hidden="true" className="absolute right-0 left-0 border-t border-dashed border-[#243049]" style={{ bottom: `${p}%` }} />
                <span
                  aria-hidden="true"
                  className="absolute -left-[46px] w-10 text-right text-[11px] text-sub"
                  style={{ bottom: `${p}%`, transform: "translateY(50%)" }}
                >
                  {kLabel(Math.round((axisMax * p) / 100))}
                </span>
              </div>
            ))}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              role="img"
              aria-label="Spending line chart"
              className="absolute top-0 left-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" style={{ stopColor: "rgb(var(--t-g1))" }} stopOpacity="0.35" />
                  <stop offset="1" style={{ stopColor: "rgb(var(--t-g1))" }} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={area} fill="url(#lineFill)" stroke="none" />
              <polyline
                points={pts.join(" ")}
                fill="none"
                style={{ stroke: "rgb(var(--t-g1))" }}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {bars.map((b, i) => {
              const isBest = best && b.v === max;
              const size = isBest ? 13 : 9;
              return (
                <div
                  key={i}
                  title={`${b.full} · ${formatCurrency(b.v)}`}
                  className="absolute h-0 w-0"
                  style={{ left: `${xOf(i)}%`, bottom: `${(b.v / axisMax) * 100}%` }}
                >
                  {showAmounts && b.v > 0 && (
                    <span className="absolute bottom-3 left-0 -translate-x-1/2 text-xs font-semibold whitespace-nowrap text-soft">
                      {formatCurrency(b.v)}
                    </span>
                  )}
                  <div
                    className="absolute bottom-0 left-0 box-border -translate-x-1/2 translate-y-1/2 rounded-full border-2"
                    style={{
                      width: size,
                      height: size,
                      background: isBest ? "#F59E0B" : "#0B1020",
                      borderColor: isBest ? "#FDE68A" : "#60A5FA",
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div className="relative mt-2.5 mr-2 ml-[46px] h-[18px]">
            {bars.map((b, i) => (
              <span
                key={i}
                className="absolute -translate-x-1/2 text-[11px] whitespace-nowrap text-sub"
                style={{ left: `${xOf(i)}%` }}
              >
                {!daily || bars.length <= 16 || i === 0 || (i + 1) % 5 === 0 ? b.label : ""}
              </span>
            ))}
          </div>
        </>
      )}

      {type === "bar" && (
        <div className="flex h-[190px] items-end gap-1">
          {bars.map((b, i) => (
            <div
              key={i}
              title={`${b.full} · ${formatCurrency(b.v)}`}
              className="flex h-full max-w-[44px] min-w-0 flex-1 flex-col items-center justify-end gap-1"
            >
              {showAmounts && b.v > 0 && <span className="text-xs font-semibold text-soft">{formatCurrency(b.v)}</span>}
              <div
                className="w-full rounded-t"
                style={{
                  height: b.v ? Math.max(4, Math.round((b.v / max) * 140)) : 2,
                  background: best && b.v === max ? "#F59E0B" : "var(--t-accent)",
                }}
              />
              <span className="text-[11px] whitespace-nowrap text-sub">{b.label}</span>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

export default SpendingChart;
