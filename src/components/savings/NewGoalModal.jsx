import { useState } from "react";
import { createGoal } from "../../api/goalApi";

function NewGoalModal({ onClose, onSaved }) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Enter a goal name.");
      return;
    }
    if (!(Number(target) > 0)) {
      setError("Enter a target greater than 0.");
      return;
    }
    try {
      await createGoal({ name: name.trim(), target: Number(target) });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the goal.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/65 p-6 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog" onClick={(e) => e.stopPropagation()}
        aria-modal="true"
        aria-labelledby="goal-dialog-title"
        className="max-h-full w-full max-w-[480px] overflow-y-auto"
      >
        <h2 id="goal-dialog-title" className="text-[22px] font-semibold">
          New Savings Goal
        </h2>

        <div className="mt-3 rounded-2xl border border-white/10 bg-panel p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          {error && <p className="mb-4 text-danger">{error}</p>}

          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Goal name (e.g. Goa trip)</span>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="field mt-1.5" />
          </label>

          <label className="mb-6 block">
            <span className="text-sm font-medium text-soft">Target amount (₹)</span>
            <input
              type="number"
              min="0"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="field mt-1.5"
            />
          </label>

          <div className="flex gap-3">
            <button type="button" onClick={handleSave} className="btn-primary">
              Save Goal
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

export default NewGoalModal;
