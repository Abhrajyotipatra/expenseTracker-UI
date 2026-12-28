import { useCategories } from "../../context/CategoryContext";

// expenses: all expenses, used only for the count on each tab
function CategoryTabs({ selected, onSelect, expenses, onNew }) {
  const { categories } = useCategories();
  const tabs = [{ name: "", label: "All", color: "#94A3B8" }].concat(
    categories.map((c) => ({ name: c.name, label: c.name, color: c.color }))
  );

  return (
    <div className="mt-5 flex gap-2 overflow-x-auto pb-3 md:flex-wrap md:pb-0">
      {tabs.map((tab) => {
        const active = selected === tab.name;
        const count = tab.name ? expenses.filter((e) => e.category === tab.name).length : expenses.length;
        return (
          <button
            key={tab.label}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(tab.name)}
            className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm ${
              active
                ? "border-bright bg-nb text-accent"
                : "border-white/10 bg-white/5 text-soft"
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: tab.color }} />
            {tab.label}
            <span className="text-xs opacity-80">{count}</span>
          </button>
        );
      })}
      <button
        type="button"
        aria-label="New category"
        title="New category"
        onClick={onNew}
        className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-dashed border-white/30 bg-transparent text-lg text-sub"
      >
        +
      </button>
    </div>
  );
}

export default CategoryTabs;
