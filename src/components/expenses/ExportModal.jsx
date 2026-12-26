import { useState } from "react";
import { getExpenses } from "../../api/expenseApi";
import { formatDate } from "../../utils/format";

const pad = (n) => String(n).padStart(2, "0");
const toDate = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

// filters: what is currently set on the Expenses page (category, search, dates)
function ExportModal({ filters, onClose }) {
  const [period, setPeriod] = useState("filters");
  const [type, setType] = useState("csv");
  const [error, setError] = useState("");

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

  const rowsOf = (list) =>
    list.map((e) => [formatDate(e.date), e.description || "", e.category, e.paymentMethod || "Cash", e.amount]);

  const downloadCsv = (rows) => {
    const lines = [["Date", "Item", "Category", "Payment", "Amount"]].concat(rows);
    const text = lines.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    link.download = "expenses.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // opens a simple table in a new tab and the browser's print dialog (choose "Save as PDF")
  const printPdf = (rows) => {
    const total = rows.reduce((sum, r) => sum + r[4], 0);
    const body = rows.map((r) => `<tr>${r.map((c) => `<td>${String(c).replace(/</g, "&lt;")}</td>`).join("")}</tr>`).join("");
    const win = window.open("", "_blank");
    win.document.write(
      `<html><head><title>Expenses</title><style>body{font-family:sans-serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px;text-align:left}</style></head><body><h2>Expenses</h2><table><tr><th>Date</th><th>Item</th><th>Category</th><th>Payment</th><th>Amount</th></tr>${body}</table><p><b>Total: Rs ${total}</b></p></body></html>`
    );
    win.document.close();
    win.print();
  };

  const handleDownload = async () => {
    try {
      const res = await getExpenses(buildParams());
      const rows = rowsOf(res.data);
      if (type === "csv") downloadCsv(rows);
      else printPdf(rows);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not export.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="export-dialog-title" className="max-h-full w-full max-w-[440px] overflow-y-auto">
        <h2 id="export-dialog-title" className="text-[22px] font-semibold">
          Export Expenses
        </h2>
        <div className="mt-3 rounded-2xl border border-white/10 bg-[#151c34] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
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
                    type === key ? "border-blue-500 bg-[#1e2a52] text-accent" : "border-white/10 bg-white/5 text-soft"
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
