import { deleteGoal } from "../../api/goalApi";
import { formatCurrency, formatDate } from "../../utils/format";
import GlassCard from "../common/GlassCard";

function CompletedGoalCard({ goal, onMarkUsed, onChange }) {
  const used = Boolean(goal.usedOn);

  const handleDelete = async () => {
    if (!window.confirm(`Delete the goal "${goal.name}"?`)) return;
    try {
      await deleteGoal(goal._id);
      onChange();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <GlassCard className="min-w-0 flex-[1_1_300px] p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 font-semibold">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: goal.color }} />
          {goal.name}
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            used ? "border-soft text-soft" : "border-emerald-300 text-emerald-300"
          }`}
        >
          {used ? "Used" : "Goal reached"}
        </span>
      </div>

      <div className="mt-3 text-2xl font-bold">
        {formatCurrency(goal.saved)}{" "}
        <span className="text-[13px] font-normal text-sub">of {formatCurrency(goal.target)}</span>
      </div>
      <div className="mt-2.5 h-2 rounded bg-[#243049]">
        <div className="h-2 w-full rounded" style={{ background: goal.color }} />
      </div>
      <div className="mt-2 text-[13px] text-soft">
        {used
          ? `Used on ${formatDate(goal.usedOn)}${goal.asExpense ? " · added as expense" : ""}`
          : `Completed on ${formatDate(goal.completedOn)}`}
      </div>

      <div className="mt-3.5 flex gap-2">
        {!used && (
          <button
            type="button"
            aria-label={`Mark ${goal.name} as used`}
            onClick={() => onMarkUsed(goal)}
            className="btn-primary"
          >
            Mark as used
          </button>
        )}
        <button
          type="button"
          aria-label={`Delete goal ${goal.name}`}
          onClick={handleDelete}
          className="btn-ghost !px-3.5 !py-2.5 !text-danger"
        >
          Delete
        </button>
      </div>
    </GlassCard>
  );
}

export default CompletedGoalCard;
