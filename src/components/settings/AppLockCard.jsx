import { useEffect, useState } from "react";
import GlassCard from "../common/GlassCard";
import { removePin, setPin } from "../../api/lockApi";
import { useAuth } from "../../context/AuthContext";
import { useLock } from "../../context/LockContext";
import { useSettings } from "../../context/SettingsContext";
import { biometricEnabled, biometricSupported, disableBiometric, enableBiometric } from "../../utils/biometric";

function Switch({ on, label, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full ${on ? "bg-brand" : "bg-white/15"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

function PinField({ label, value, onChange }) {
  return (
    <label className="block flex-1 basis-40">
      <span className="text-sm font-medium text-soft">{label}</span>
      <input type="password" inputMode="numeric" maxLength={4} value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))} className="field mt-1.5" />
    </label>
  );
}

function AppLockCard() {
  const { user } = useAuth();
  const { settings, patch } = useSettings();
  const { after, setAfter, lockNow } = useLock();
  const [panel, setPanel] = useState(null); // "set" | "change" | "off"
  const [current, setCurrent] = useState("");
  const [pin, setNewPin] = useState("");
  const [again, setAgain] = useState("");
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [canBio, setCanBio] = useState(false);
  const [bioOn, setBioOn] = useState(() => biometricEnabled(user._id));

  useEffect(() => {
    biometricSupported().then(setCanBio);
  }, []);

  const open = (name) => {
    setPanel(name);
    setCurrent("");
    setNewPin("");
    setAgain("");
    setMsg({ text: "", ok: true });
  };

  const fail = (err, fallback) => setMsg({ text: err.response?.data?.message || fallback, ok: false });

  const submit = async () => {
    if (panel !== "off") {
      if (!/^\d{4}$/.test(pin)) return setMsg({ text: "PIN must be 4 digits.", ok: false });
      if (pin !== again) return setMsg({ text: "The two PINs are not the same.", ok: false });
    }
    try {
      if (panel === "off") {
        await removePin(current);
        patch({ hasPin: false });
        disableBiometric(user._id);
        setBioOn(false);
        setMsg({ text: "App lock is off.", ok: true });
      } else {
        await setPin(pin, panel === "change" ? current : undefined);
        patch({ hasPin: true });
        setMsg({ text: panel === "set" ? "App lock is on." : "PIN updated.", ok: true });
      }
      setPanel(null);
    } catch (err) {
      fail(err, "Could not save. Try again.");
    }
  };

  const toggleBio = async (on) => {
    try {
      if (on) await enableBiometric(user);
      else disableBiometric(user._id);
      setBioOn(on);
      setMsg({ text: on ? "Fingerprint is on for this device." : "Fingerprint is off for this device.", ok: true });
    } catch {
      setMsg({ text: "Could not set up the fingerprint on this device.", ok: false });
    }
  };

  return (
    <GlassCard className="mt-5 p-6">
      <h2 className="text-base font-semibold">App lock</h2>
      <p className="mt-0.5 mb-3 text-sm text-sub">
        You stay signed in for 60 days, so there is no automatic logout after 1 hour. The PIN keeps your data safe if someone else opens the app.
      </p>

      <div className="flex items-center gap-3 border-t border-white/[0.06] py-3">
        <div className="flex-1">
          <div className="text-[15px] font-semibold">Ask for PIN</div>
          <div className="text-[13px] text-sub">A PIN screen shows before the app opens.</div>
        </div>
        <Switch on={settings.hasPin} label="Ask for PIN" onChange={(on) => open(on ? "set" : "off")} />
      </div>

      {settings.hasPin && (
        <>
          <div className="flex flex-wrap items-end gap-3.5 border-t border-white/[0.06] pt-4">
            <label className="block flex-1 basis-56">
              <span className="text-sm font-medium text-soft">Lock the app (this device)</span>
              <select value={after} onChange={(e) => setAfter(e.target.value)} className="field mt-1.5">
                <option value="open">Every time the app opens</option>
                <option value="1">After 1 minute away</option>
                <option value="5">After 5 minutes away</option>
              </select>
            </label>
            <button type="button" onClick={() => open("change")} className="btn-ghost !px-4 !py-2.5">
              Change PIN
            </button>
            <button type="button" onClick={lockNow} className="btn-primary">
              Lock now
            </button>
          </div>

          {canBio && (
            <div className="mt-4 flex items-center gap-3 border-t border-white/[0.06] pt-3">
              <div className="flex-1">
                <div className="text-[15px] font-semibold">Use fingerprint</div>
                <div className="text-[13px] text-sub">Open with your fingerprint or face on this device. The PIN still works.</div>
              </div>
              <Switch on={bioOn} label="Use fingerprint" onChange={toggleBio} />
            </div>
          )}
        </>
      )}

      {panel && (
        <div className="mt-4 flex flex-wrap items-end gap-3.5">
          {(panel === "change" || panel === "off") && <PinField label={panel === "off" ? "Enter your PIN to turn it off" : "Current PIN"} value={current} onChange={setCurrent} />}
          {panel !== "off" && <PinField label={panel === "set" ? "New PIN (4 digits)" : "New PIN"} value={pin} onChange={setNewPin} />}
          {panel !== "off" && <PinField label="Confirm PIN" value={again} onChange={setAgain} />}
          <button type="button" onClick={submit} className="btn-primary">
            {panel === "off" ? "Turn off" : "Save PIN"}
          </button>
          <button type="button" onClick={() => setPanel(null)} className="btn-ghost !px-4 !py-2.5">
            Cancel
          </button>
        </div>
      )}

      {msg.text && <p className={`mt-3 text-[13px] ${msg.ok ? "text-emerald-300" : "text-danger"}`}>{msg.text}</p>}
      {settings.hasPin && <p className="mt-3 text-xs text-sub">5 wrong PINs log you out. Forgot the PIN? Login again with your password.</p>}
    </GlassCard>
  );
}

export default AppLockCard;
