import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getExpenses } from "../api/expenseApi";
import { useExpenseModal } from "../context/ExpenseModalContext";
import { formatCurrency } from "../utils/format";
import GlassCard from "../components/common/GlassCard";
import CategoryTabs from "../components/expenses/CategoryTabs";
import ExpenseFilters from "../components/expenses/ExpenseFilters";
import ExpenseRow from "../components/expenses/ExpenseRow";
import Pagination from "../components/expenses/Pagination";
import ExportModal from "../components/expenses/ExportModal";
import NewCategoryModal from "../components/categories/NewCategoryModal";
import { ExpensesSkeleton } from "../components/common/Skeletons";

const LIMIT = 10;

function Expenses() {
  const location = useLocation();
  const { openAdd, version } = useExpenseModal();
  const [category, setCategory] = useState(location.state?.category || "");
  const [filters, setFilters] = useState({ search: "", startDate: "", endDate: "", sortBy: "date", order: "desc" });
  const [page, setPage] = useState(1);
  const [showExport, setShowExport] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [expenses, setExpenses] = useState([]); // current page
  const [allExpenses, setAllExpenses] = useState([]); // everything, for tab counts and totals
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const params = { page, limit: LIMIT, sortBy: filters.sortBy, order: filters.order };
    if (category) params.category = category;
    if (filters.search) params.search = filters.search;
    if (filters.startDate && filters.endDate) {
      params.startDate = filters.startDate;
      params.endDate = filters.endDate;
    }
    getExpenses(params)
      .then((res) => setExpenses(res.data))
      .catch((err) => console.error(err))
      .finally(() => setReady(true));
  }, [category, filters, page, version]);

  useEffect(() => {
    getExpenses({ limit: 1000 })
      .then((res) => setAllExpenses(res.data))
      .catch((err) => console.error(err));
  }, [version]);

  const changeCategory = (name) => {
    setCategory(name);
    setPage(1);
  };

  const changeFilter = (name, value) => {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  };

  if (!ready) return <ExpensesSkeleton />;

  const inCategory = category ? allExpenses.filter((e) => e.category === category) : allExpenses;
  const categoryTotal = inCategory.reduce((sum, e) => sum + e.amount, 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-semibold">Expenses</h1>
        <div className="flex gap-2.5">
          <button type="button" onClick={() => setShowExport(true)} className="btn-ghost !px-4 !py-2.5">
            Export
          </button>
          <button type="button" onClick={openAdd} className="btn-primary hidden md:block">
            + Add Expense
          </button>
        </div>
      </div>

      <ExpenseFilters filters={filters} onChange={changeFilter} />

      <CategoryTabs selected={category} onSelect={changeCategory} expenses={allExpenses} onNew={() => setShowNewCategory(true)} />
      <p className="mx-1 mt-2 font-semibold text-soft">
        {category || "All expenses"} · {inCategory.length} {inCategory.length === 1 ? "expense" : "expenses"} ·{" "}
        {formatCurrency(categoryTotal)}
      </p>

      <GlassCard className="mt-4">
        {expenses.length === 0 && <p className="p-6 text-sub">No expenses found.</p>}
        {expenses.map((e) => (
          <ExpenseRow key={e._id} expense={e} />
        ))}
      </GlassCard>

      <Pagination page={page} hasNext={expenses.length === LIMIT} onChange={setPage} />

      {showExport && <ExportModal filters={{ ...filters, category }} onClose={() => setShowExport(false)} />}
      {showNewCategory && (
        <NewCategoryModal onClose={() => setShowNewCategory(false)} onAdded={(name) => changeCategory(name)} />
      )}
    </>
  );
}

export default Expenses;
