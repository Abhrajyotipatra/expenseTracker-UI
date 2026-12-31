import { useEffect, useState } from "react";
import GlassCard from "../common/GlassCard";
import { removePin, setPin } from "../../api/lockApi";
import { useAuth } from "../../context/AuthContext";
import { useLock } from "../../context/LockContext";
import { useSettings } from "../../context/SettingsContext";
import { biometricEnabled, biometricSupported, disableBiometric, enableBiometric } from "../../utils/biometric";

function Switch({ on, label, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${on ? "bg-brand" : "bg-white/15"}`}>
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

// PIN and fingerprint are two separate switches, both off at the start.
// The PIN belongs to the account, the fingerprint to this device only.
function AppLockCard() {
  const { user } = useAuth();
  const { settings, patch } = useSettings();
  const { after, setAfter, lockNow, changeBio } = useLock();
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
        setMsg({ text: "PIN is off.", ok: true });
      } else {
        await setPin(pin, panel === "change" ? current : undefined);
        patch({ hasPin: true });
        setMsg({ text: panel === "set" ? "PIN is on." : "PIN updated.", ok: true });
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
      changeBio(on);
      setMsg({ text: on ? "Fingerprint is on for this device." : "Fingerprint is off for this device.", ok: true });
    } catch {
      setMsg({ text: "Could not set up the fingerprint on this device.", ok: false });
    }
  };

  const anyLock = settings.hasPin || bioOn;

  return (
    <GlassCard className="mt-5 p-6">
      <h2 className="text-base font-semibold">App lock</h2>
      <p className="mt-0.5 mb-3 text-sm text-sub">
        You stay signed in for 60 days. Turn on a PIN, a fingerprint, or both, to keep your data safe if someone else opens the app.
      </p>

      <div className="flex items-center gap-3 border-t border-white/[0.06] py-3">
        <div className="flex-1">
          <div className="text-[15px] font-semibold">PIN</div>
          <div className="text-[13px] text-sub">A 4 digit PIN, works on all your devices.</div>
        </div>
        <Switch on={settings.hasPin} label="PIN" onChange={(on) => open(on ? "set" : "off")} />
      </div>

      <div className="flex items-center gap-3 border-t border-white/[0.06] py-3">
        <div className="flex-1">
          <div className="text-[15px] font-semibold">Fingerprint / Face unlock</div>
          <div className="text-[13px] text-sub">{canBio ? "Uses this device's own screen lock. Only for this device." : "This device or browser does not support it."}</div>
        </div>
        <Switch on={bioOn} label="Fingerprint or face unlock" onChange={canBio || bioOn ? toggleBio : () => setMsg({ text: "This device or browser does not support fingerprint unlock.", ok: false })} />
      </div>

      {anyLock && (
        <div className="flex flex-wrap items-end gap-3.5 border-t border-white/[0.06] pt-4">
          <label className="block flex-1 basis-56">
            <span className="text-sm font-medium text-soft">Lock the app (this device)</span>
            <select value={after} onChange={(e) => setAfter(e.target.value)} className="field mt-1.5">
              <option value="open">Every time the app opens</option>
              <option value="1">After 1 minute away</option>
              <option value="5">After 5 minutes away</option>
            </select>
          </label>
          {settings.hasPin && (
            <button type="button" onClick={() => open("change")} className="btn-ghost !px-4 !py-2.5">
              Change PIN
            </button>
          )}
          <button type="button" onClick={lockNow} className="btn-primary">
            Lock now
          </button>
        </div>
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
      {anyLock && (
        <p className="mt-3 text-xs text-sub">
          {settings.hasPin ? "5 wrong PINs log you out. Forgot the PIN? Login again with your password." : "If the fingerprint does not work, login again with your password."}
        </p>
      )}
    </GlassCard>
  );
}

export default AppLockCard;
