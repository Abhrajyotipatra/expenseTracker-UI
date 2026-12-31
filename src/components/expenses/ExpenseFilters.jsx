import DatePicker from "../common/DatePicker";
import GlassCard from "../common/GlassCard";

function ExpenseFilters({ filters, onChange }) {
  return (
    <>
      <GlassCard className="mt-5 flex flex-wrap items-end gap-3 p-4">
        <label className="min-w-[180px] flex-[1_1_180px]">
          <span className="mb-1 block text-xs text-sub">Search description</span>
          <input
            type="text"
            placeholder="e.g. lunch"
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            className="field"
          />
        </label>
        <div className="w-[150px]">
          <span className="mb-1 block text-xs text-sub">From</span>
          <DatePicker title="From date" value={filters.startDate} onChange={(v) => onChange("startDate", v)} />
        </div>
        <div className="w-[150px]">
          <span className="mb-1 block text-xs text-sub">To</span>
          <DatePicker title="To date" value={filters.endDate} onChange={(v) => onChange("endDate", v)} />
        </div>
        <label className="w-[130px]">
          <span className="mb-1 block text-xs text-sub">Sort by</span>
          <select value={filters.sortBy} onChange={(e) => onChange("sortBy", e.target.value)} className="field">
            <option value="date">Date</option>
            <option value="amount">Amount</option>
          </select>
        </label>
        <label className="w-[130px]">
          <span className="mb-1 block text-xs text-sub">Order</span>
          <select value={filters.order} onChange={(e) => onChange("order", e.target.value)} className="field">
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </label>
      </GlassCard>
      <p className="mx-1 mt-2 text-xs text-sub">The date filter applies once both From and To are picked.</p>
    </>
  );
}

export default ExpenseFilters;
