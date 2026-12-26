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
        <label className="w-[150px]">
          <span className="mb-1 block text-xs text-sub">From</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => onChange("startDate", e.target.value)}
            className="field"
          />
        </label>
        <label className="w-[150px]">
          <span className="mb-1 block text-xs text-sub">To</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => onChange("endDate", e.target.value)}
            className="field"
          />
        </label>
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
