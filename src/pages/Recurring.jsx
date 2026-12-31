import { useEffect, useState } from "react";
import { deleteRecurring, getRecurring, toggleRecurring } from "../api/recurringApi";
import { useCategories } from "../context/CategoryContext";
import { useExpenseModal } from "../context/ExpenseModalContext";
import { formatCurrency, formatDate } from "../utils/format";
import GlassCard from "../components/common/GlassCard";
import NewRecurringModal from "../components/recurring/NewRecurringModal";
import { RecurringSkeleton } from "../components/common/Skeletons";

// date of the next time this item will be added
const nextDate = (day) => {
  const now = new Date();
  const month = day > now.getDate() ? now.getMonth() : now.getMonth() + 1;
  return formatDate(Date.UTC(now.getFullYear(), month, day));
};

function Recurring() {
  const { getColor } = useCategories();
  const { refresh } = useExpenseModal();
  const [items, setItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [ready, setReady] = useState(false);

  const load = () =>
    getRecurring()
      .then((res) => setItems(res.data))
      .catch((err) => console.error(err))
      .finally(() => setReady(true));

  useEffect(() => {
    load();
  }, []);

  const handleToggle = async (id) => {
    await toggleRecurring(id);
    load();
  };

  const handleDelete = async (id) => {
    await deleteRecurring(id);
    load();
  };

  if (!ready) return <RecurringSkeleton />;

  const active = items.filter((r) => r.active);
  const total = active.reduce((sum, r) => sum + r.amount, 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold">Recurring</h1>
          <p className="mt-1 text-sub">Fixed expenses that are added to your list automatically on their day every month.</p>
        </div>
        <button type="button" onClick={() => setShowModal(true)} className="btn-primary">
          + New recurring
        </button>
      </div>

      <GlassCard className="mt-5 flex flex-wrap gap-x-10 gap-y-2 !rounded-[20px] p-[22px]">
        <div>
          <div className="text-sub">Added every month</div>
          <div className="text-[28px] font-bold">{formatCurrency(total)}</div>
        </div>
        <div>
          <div className="text-sub">Status</div>
          <div className="text-[28px] font-bold">{active.length} active</div>
        </div>
      </GlassCard>

      {items.length === 0 && <p className="mx-1 mt-5 text-sub">No recurring expenses yet.</p>}

      <div className="mt-5 flex flex-col gap-3">
        {items.map((r) => (
          <GlassCard
            key={r._id}
            className={`flex flex-wrap items-center justify-between gap-3 px-5 py-[18px] ${r.active ? "" : "opacity-60"}`}
          >
            <div className="min-w-[240px] flex-1">
              <div className="flex items-center gap-2 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: getColor(r.category) }} />
                {r.name}
                <span className="text-xs font-semibold" style={{ color: r.active ? "#6EE7B7" : "#CBD5E1" }}>
                  {r.active ? "Active" : "Paused"}
                </span>
              </div>
              <div className="mt-1 text-soft">
                {formatCurrency(r.amount)} · {r.category} · {r.paymentMethod}
              </div>
              <div className="mt-0.5 text-[13px] text-sub">
                Every month on day {r.day} · {r.active ? `Next: ${nextDate(r.day)}` : "Paused, nothing will be added"}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label={`${r.active ? "Pause" : "Resume"} ${r.name}`}
                onClick={() => handleToggle(r._id)}
                className="btn-ghost"
              >
                {r.active ? "Pause" : "Resume"}
              </button>
              <button type="button" aria-label={`Delete ${r.name}`} onClick={() => handleDelete(r._id)} className="btn-ghost !text-danger">
                Delete
              </button>
            </div>
          </GlassCard>
        ))}
      </div>

      {showModal && (
        <NewRecurringModal
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            load();
            refresh();
          }}
        />
      )}
    </>
  );
}

export default Recurring;
