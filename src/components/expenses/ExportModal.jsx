import { useState } from "react";
import { getExpenses } from "../../api/expenseApi";
import { formatDate } from "../../utils/format";
import logoInline from "../../assets/logo.png?inline";
import { useAuth } from "../../context/AuthContext";
import { useCategories } from "../../context/CategoryContext";

const pad = (n) => String(n).padStart(2, "0");
const toDate = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

// filters: what is currently set on the Expenses page (category, search, dates)
function ExportModal({ filters, onClose }) {
  const [period, setPeriod] = useState("filters");
  const [type, setType] = useState("csv");
  const [error, setError] = useState("");
  const { user } = useAuth();
  const { getColor } = useCategories();

  const buildParams = () => {
    const params = { limit: 10000, sortBy: "date", order: "desc" };
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    if (period === "filters") {
      if (filters.category) params.category = filters.category;
      if (filters.search) params.search = filters.search;
      if (filters.startDate && filters.endDate) {
        params.startDate = filters.startDate;
        params.endDate = filters.endDate;
      }
    } else if (period === "this") {
      params.startDate = toDate(y, m, 1);
      params.endDate = toDate(y, m, new Date(y, m + 1, 0).getDate());
    } else if (period === "last") {
      const last = new Date(y, m - 1, 1);
      params.startDate = toDate(last.getFullYear(), last.getMonth(), 1);
      params.endDate = toDate(last.getFullYear(), last.getMonth(), new Date(y, m, 0).getDate());
    }
    return params;
  };

  // the date stays as it came from the server here, it is formatted once when the file or report is made
  const rowsOf = (list) => list.map((e) => [e.date, e.description || "", e.category, e.paymentMethod || "Cash", e.amount]);

  const downloadCsv = (rows) => {
    const lines = [["Date", "Item", "Category", "Payment", "Amount"]].concat(rows.map((r) => [formatDate(r[0]), ...r.slice(1)]));
    const text = lines.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    link.download = "expenses.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const periodLabel = () => {
    const now = new Date();
    if (period === "this") return now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    if (period === "last") return new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    if (period === "all") return "All time";
    return filters.startDate && filters.endDate ? `${formatDate(filters.startDate)} to ${formatDate(filters.endDate)}` : "Selected expenses";
  };

  // builds the "Bold banner" report page
  const buildReport = (rows) => {
    const total = rows.reduce((sum, r) => sum + r[4], 0);
    const byCategory = {};
    rows.forEach((r) => (byCategory[r[2]] = (byCategory[r[2]] || 0) + r[4]));
    const top = Object.entries(byCategory).sort((x, y) => y[1] - x[1])[0];
    const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
    const list = rows
      .map(
        (r) => `<div class="row"><span class="dot" style="background:${getColor(r[2])}"></span>
          <div class="mid"><div class="item">${esc(r[1] || r[2])}</div><div class="meta">${esc(formatDate(r[0]))} · ${esc(r[2])} · ${esc(r[3])}</div></div>
          <div class="amt">${money(r[4])}</div></div>`
      )
      .join("");
    const css = `
      @page{margin:0}
      *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      body{margin:0;background:#F8FAFC;color:#0F172A;font-family:Inter,Segoe UI,Arial,sans-serif}
      .banner{background:linear-gradient(135deg,#2563EB,#7C3AED);color:#fff;padding:28px 36px 56px}
      .brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:16px}
      .logo{width:36px;height:36px;border-radius:10px;display:block;box-shadow:0 0 0 2px rgba(255,255,255,.35)}
      h1{margin:22px 0 4px;font-size:34px}
      .sub{opacity:.9;font-size:14px}
      .cards{display:flex;gap:14px;margin:-34px 36px 0}
      .card{flex:1;background:#fff;border-radius:14px;padding:16px 18px;box-shadow:0 4px 14px rgba(15,23,42,.12)}
      .lbl{font-size:12px;color:#64748B}
      .val{margin-top:4px;font-size:22px;font-weight:700}
      .list{margin:22px 36px 36px}
      .row{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #E2E8F0;break-inside:avoid}
      .dot{width:11px;height:11px;border-radius:50%;flex:none}
      .mid{flex:1}.item{font-weight:700;font-size:14px}.meta{margin-top:2px;font-size:12px;color:#64748B}
      .amt{font-weight:700;font-size:14px}`;
    const logo = `<img class="logo" src="${logoInline}" alt="">`;
    return `<html><head><title>Expense Report</title><style>${css}</style></head><body>
        <div class="banner"><div class="brand">${logo}ExpenseTracker</div>
        <h1>Expense Report</h1><div class="sub">${esc(periodLabel())} · ${esc(user?.userName || "")}</div></div>
        <div class="cards">
          <div class="card"><div class="lbl">Total</div><div class="val">${money(total)}</div></div>
          <div class="card"><div class="lbl">Expenses</div><div class="val">${rows.length}</div></div>
          <div class="card"><div class="lbl">Top category</div><div class="val">${top ? esc(top[0]) : "-"}</div></div>
        </div>
        <div class="list">${list}</div></body></html>`;
  };

  // The tab is opened at the click (before waiting for the server), otherwise the browser blocks it as a pop-up.
  const openReportTab = () => {
    const win = window.open("", "_blank");
    if (win) win.document.write('<html><head><title>Expense Report</title></head><body style="margin:0;display:flex;height:100vh;align-items:center;justify-content:center;font-family:Arial,sans-serif;color:#475569">Preparing your report...</body></html>');
    return win;
  };

  // shows the report in that tab and opens the print dialog (choose "Save as PDF").
  // If the browser did not allow the tab, a hidden frame on this page is printed instead.
  const printReport = (html, win) => {
    if (win && !win.closed) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 300);
      return;
    }
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(frame);
    frame.contentDocument.open();
    frame.contentDocument.write(html);
    frame.contentDocument.close();
    setTimeout(() => {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    }, 400);
    setTimeout(() => frame.remove(), 120000);
  };

  const handleDownload = async () => {
    setError("");
    const win = type === "pdf" ? openReportTab() : null;
    try {
      const res = await getExpenses(buildParams());
      const rows = rowsOf(res.data);
      if (type === "csv") downloadCsv(rows);
      else printReport(buildReport(rows), win);
      onClose();
    } catch (err) {
      if (win) win.close();
      setError(err.response?.data?.message || (err.message ? `Could not export: ${err.message}` : "Could not export."));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" onClick={(e) => e.stopPropagation()} aria-modal="true" aria-labelledby="export-dialog-title" className="max-h-full w-full max-w-[440px] overflow-y-auto">
        <h2 id="export-dialog-title" className="text-[22px] font-semibold">
          Export Expenses
        </h2>
        <div className="mt-3 rounded-2xl border border-white/10 bg-panel p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          {error && <p className="mb-4 text-danger">{error}</p>}

          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Period</span>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} className="field mt-1.5">
              <option value="filters">Current filters</option>
              <option value="this">This month</option>
              <option value="last">Last month</option>
              <option value="all">All time</option>
            </select>
          </label>

          <div className="mb-6">
            <span className="text-sm font-medium text-soft">File type</span>
            <div className="mt-1.5 flex gap-2">
              {[["csv", "CSV (Excel)"], ["pdf", "PDF"]].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={type === key}
                  onClick={() => setType(key)}
                  className={`flex-1 cursor-pointer rounded-lg border px-3 py-2.5 text-sm ${
                    type === key ? "border-bright bg-nb text-accent" : "border-white/10 bg-white/5 text-soft"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={handleDownload} className="btn-primary">
              Download
            </button>
            <button type="button" onClick={onClose} className="btn-ghost !px-5 !py-2.5">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExportModal;
