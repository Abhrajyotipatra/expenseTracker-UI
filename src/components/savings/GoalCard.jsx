import { useState } from "react";
import { addToGoal, deleteGoal } from "../../api/goalApi";
import { formatCurrency } from "../../utils/format";
import GlassCard from "../common/GlassCard";

function GoalCard({ goal, onChange }) {
  const [amount, setAmount] = useState("");
  const percent = Math.min(100, Math.round((goal.saved / goal.target) * 100));

  const handleAdd = async () => {
    if (!(Number(amount) > 0)) return;
    try {
      await addToGoal(goal._id, Number(amount));
      setAmount("");
      onChange();
    } catch (err) {
      console.error(err);
    }
  };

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
        <button
          type="button"
          aria-label={`Delete goal ${goal.name}`}
          onClick={handleDelete}
          className="btn-ghost !px-2.5 !py-1 !text-xs !text-danger"
        >
          Delete
        </button>
      </div>

      <div className="mt-3 text-2xl font-bold">
        {formatCurrency(goal.saved)}{" "}
        <span className="text-[13px] font-normal text-sub">of {formatCurrency(goal.target)}</span>
      </div>
      <div className="mt-2.5 h-2 rounded bg-[#243049]">
        <div className="h-2 rounded" style={{ width: `${percent}%`, background: goal.color }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[13px]">
        <span className="text-sub">{formatCurrency(goal.target - goal.saved)} to go</span>
        <span className="font-semibold text-soft">{percent}%</span>
      </div>

      <div className="mt-3.5 flex gap-2">
        <input
          type="number"
          min="0"
          placeholder="Amount (₹)"
          aria-label={`Amount to add to ${goal.name}`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="field min-w-0 flex-1 !py-2.5"
        />
        <button type="button" aria-label={`Add money to ${goal.name}`} onClick={handleAdd} className="btn-primary shrink-0">
          Add
        </button>
      </div>
    </GlassCard>
  );
}

export default GoalCard;
