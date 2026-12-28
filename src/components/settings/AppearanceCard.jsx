import { useState } from "react";
import GlassCard from "../common/GlassCard";
import { useSettings } from "../../context/SettingsContext";
import { THEMES } from "../../utils/themes";

function AppearanceCard() {
  const { settings, save } = useSettings();
  const [error, setError] = useState("");

  const pick = async (key) => {
    try {
      setError("");
      await save({ theme: key });
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the theme.");
    }
  };

  return (
    <GlassCard className="mt-5 p-6">
      <h2 className="text-base font-semibold">Appearance</h2>
      <p className="mt-0.5 mb-4 text-sm text-sub">Pick the colours you like. It is saved to your account.</p>
      {error && <p className="mb-3 text-danger">{error}</p>}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {THEMES.map((t) => {
          const selected = settings.theme === t.key;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={selected}
              onClick={() => pick(t.key)}
              className={`relative cursor-pointer rounded-xl border-2 p-2 text-left ${selected ? "border-white" : "border-transparent"} bg-white/[0.04]`}
            >
              <div
                className="h-14 rounded-lg"
                style={{
                  background: `radial-gradient(circle at 25% 0%, rgba(${t.g1}, 0.6), transparent 55%), radial-gradient(circle at 100% 100%, rgba(${t.g2}, 0.5), transparent 55%), ${t.bg}`,
                }}
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate text-[13px] font-medium">{t.name}</span>
                <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: t.accent }} />
              </div>
              {selected && (
                <span className="absolute top-3.5 right-3.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-black">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}

export default AppearanceCard;
