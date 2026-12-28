import { useEffect, useState } from "react";
import GlassCard from "../common/GlassCard";
import { useSettings } from "../../context/SettingsContext";

const TYPES = [
  ["warn", "Budget almost used", "When a category budget reaches your alert level"],
  ["over", "Budget crossed", "When spending goes above a category budget"],
  ["rec", "Recurring expense added", "When a monthly bill is added automatically"],
  ["big", "Large expense", "When a single expense is above your limit"],
  ["goal", "Savings goal reached", "When a goal is fully saved"],
  ["sum", "Monthly summary", "A short summary at the start of each month"],
];

function Switch({ on, label, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full ${on ? "bg-brand" : "bg-white/15"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

function NotificationsCard() {
  const { settings, save } = useSettings();
  const [limit, setLimit] = useState(String(settings.bigLimit));
  const [error, setError] = useState("");

  useEffect(() => {
    setLimit(String(settings.bigLimit));
  }, [settings.bigLimit]);

  const change = async (changes) => {
    try {
      setError("");
      await save(changes);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the setting.");
    }
  };

  const saveLimit = () => {
    const n = Number(limit);
    if (limit === "" || !(n >= 0)) return setLimit(String(settings.bigLimit));
    if (n !== settings.bigLimit) change({ bigLimit: n });
  };

  return (
    <GlassCard className="mt-5 p-6">
      <h2 className="text-base font-semibold">Notifications</h2>
      <p className="mt-0.5 mb-3 text-sm text-sub">Choose what shows in the bell. Switched off types are hidden.</p>
      {error && <p className="mb-3 text-danger">{error}</p>}

      {TYPES.map(([key, title, note]) => (
        <div key={key} className="flex items-center justify-between gap-4 border-b border-white/[0.06] py-3 last:border-b-0">
          <div>
            <div className="text-[15px]">{title}</div>
            <div className="text-xs text-sub">{note}</div>
          </div>
          <Switch on={settings.notifPrefs[key]} label={title} onChange={(v) => change({ notifPrefs: { [key]: v } })} />
        </div>
      ))}

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <label className="block">
          <span className="text-sm font-medium text-soft">Budget alert at</span>
          <select value={settings.alertPercent} onChange={(e) => change({ alertPercent: Number(e.target.value) })} className="field mt-1.5">
            {[50, 70, 80, 90].map((n) => (
              <option key={n} value={n}>
                {n}% used
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium text-soft">Large expense limit (₹)</span>
          <input
            type="number"
            min="0"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            onBlur={saveLimit}
            onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
            className="field mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-soft">Auto-delete after</span>
          <select value={settings.autoDeleteDays} onChange={(e) => change({ autoDeleteDays: Number(e.target.value) })} className="field mt-1.5">
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
            <option value={90}>90 days</option>
            <option value={0}>Never</option>
          </select>
        </label>
      </div>
    </GlassCard>
  );
}

export default NotificationsCard;
