import { useState } from "react";
import { createCategory } from "../../api/categoryApi";
import { useCategories } from "../../context/CategoryContext";
import { COLOR_CHOICES } from "../../utils/constants";

// name + colour + Add button. Used in Settings and in the New Category popup.
function CategoryForm({ onAdded, onCancel }) {
  const { reload } = useCategories();
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLOR_CHOICES[0]);
  const [message, setMessage] = useState({ text: "", ok: false });

  const handleAdd = async () => {
    if (!name.trim()) {
      setMessage({ text: "Enter a category name.", ok: false });
      return;
    }
    try {
      await createCategory({ name: name.trim(), color });
      await reload();
      setMessage({ text: `Category "${name.trim()}" added.`, ok: true });
      setName("");
      if (onAdded) onAdded(name.trim());
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Could not add the category.", ok: false });
    }
  };

  return (
    <div>
      <label className="block">
        <span className="text-sm font-medium text-soft">Category name</span>
        <input
          type="text"
          placeholder="e.g. Medical"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="field mt-1.5"
        />
      </label>

      <div className="mt-3.5 text-sm text-soft">Colour</div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {COLOR_CHOICES.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Pick colour ${c}`}
            onClick={() => setColor(c)}
            className="h-7 w-7 cursor-pointer rounded-full border-2 p-0"
            style={{ background: c, borderColor: color === c ? "#fff" : "transparent" }}
          />
        ))}
        <label
          title="Pick any colour"
          className="ml-1.5 flex cursor-pointer items-center gap-2 rounded-full border border-[#2a3550] bg-white/[0.06] py-1 pr-2.5 pl-1 text-[13px] text-soft"
        >
          <input
            type="color"
            aria-label="Pick any colour"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-[26px] w-[26px] cursor-pointer rounded-full border-0 bg-transparent p-0"
          />
          Custom
        </label>
      </div>
      <div className="mt-2.5 flex items-center gap-2 text-[13px] text-sub">
        <span className="h-3 w-3 rounded-full" style={{ background: color }} />
        Selected colour {color}
      </div>

      <p className={`mt-3 min-h-5 text-[13px] ${message.ok ? "text-emerald-300" : "text-danger"}`}>{message.text}</p>

      <div className="mt-2 flex gap-3">
        <button type="button" onClick={handleAdd} className="btn-primary">
          Add category
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost !px-5 !py-2.5">
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

export default CategoryForm;
