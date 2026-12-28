import { createContext, useContext, useEffect, useState } from "react";
import { getSettings, updateSettings } from "../api/settingsApi";
import { applyTheme } from "../utils/themes";

const SettingsContext = createContext();

const defaults = {
  theme: "midnight",
  notifPrefs: { warn: true, over: true, rec: true, big: true, goal: true, sum: true },
  alertPercent: 80,
  bigLimit: 5000,
  autoDeleteDays: 30,
  hasPin: false,
  photoUrl: "",
  lastBackupAt: null,
};

// theme, notification settings, PIN status, photo and last backup of the logged in user
export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaults);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getSettings()
      .then((res) => {
        setSettings(res.data);
        applyTheme(res.data.theme);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  // changes show at once, then the backend is updated; on failure the old value comes back
  const save = async (changes) => {
    const before = settings;
    const next = { ...settings, ...changes };
    setSettings(next);
    if (changes.theme) applyTheme(changes.theme);
    try {
      const res = await updateSettings(changes);
      setSettings(res.data);
    } catch (err) {
      setSettings(before);
      applyTheme(before.theme);
      throw err;
    }
  };

  // for values the backend already changed by itself (PIN, photo, last backup)
  const patch = (changes) => setSettings((s) => ({ ...s, ...changes }));

  return <SettingsContext.Provider value={{ settings, loaded, save, patch }}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
