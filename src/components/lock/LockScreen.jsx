import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyPin } from "../../api/lockApi";
import { useAuth } from "../../context/AuthContext";
import { useLock } from "../../context/LockContext";
import { biometricEnabled, biometricSupported, unlockWithBiometric } from "../../utils/biometric";
import Avatar from "../common/Avatar";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

// full screen PIN pad. Fingerprint is an extra button, the PIN always works.
function LockScreen() {
  const { user, logout } = useAuth();
  const { unlock } = useLock();
  const navigate = useNavigate();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [bio, setBio] = useState(false);
  const [bioFails, setBioFails] = useState(0);

  useEffect(() => {
    let alive = true;
    biometricSupported().then((ok) => alive && setBio(ok && biometricEnabled(user._id)));
    return () => {
      alive = false;
    };
  }, [user._id]);

  const tryFingerprint = async () => {
    setError("");
    try {
      await unlockWithBiometric(user._id);
      unlock();
    } catch {
      const fails = bioFails + 1;
      setBioFails(fails);
      setError(fails >= 3 ? "Fingerprint did not work. Please use your PIN." : "Fingerprint did not match.");
    }
  };

  const check = async (value) => {
    setBusy(true);
    try {
      await verifyPin(value);
      unlock();
    } catch (err) {
      const data = err.response?.data;
      if (data?.loggedOut) {
        navigate(logout() ? "/dashboard" : "/login");
        return;
      }
      const left = data?.triesLeft;
      setError(left ? `Wrong PIN. ${left} ${left === 1 ? "try" : "tries"} left.` : data?.message || "Could not check the PIN. Try again.");
      setPin("");
    } finally {
      setBusy(false);
    }
  };

  const press = (k) => {
    if (busy) return;
    setError("");
    if (k === "del") return setPin(pin.slice(0, -1));
    const next = pin + k;
    setPin(next);
    if (next.length === 4) check(next);
  };

  // keyboard on the laptop
  useEffect(() => {
    const onKey = (e) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const forgot = () => {
    logout();
    navigate("/login");
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="App locked" className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-6" style={{ background: "radial-gradient(circle at 25% -5%, rgba(var(--t-g1),0.5), transparent 40%), radial-gradient(circle at 100% 100%, rgba(var(--t-g2),0.45), transparent 40%), var(--t-bg)" }}>
      <div className="w-full max-w-[320px] text-center">
        <Avatar size={64} className="mx-auto" />
        <div className="mt-3.5 text-xl font-bold">Welcome back, {user.userName}</div>
        <div className="mt-1 text-[13px] text-sub">{user.email}</div>
        <div className="mt-5 text-sm text-soft">Enter your PIN</div>
        <div className="mt-3.5 flex justify-center gap-3.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-3.5 w-3.5 rounded-full border-2 border-accent ${i < pin.length ? "bg-accent" : ""}`} />
          ))}
        </div>
        <div role="alert" className="mt-3 min-h-5 text-[13px] text-danger">
          {error}
        </div>
        <div className="mt-2 grid grid-cols-3 justify-center gap-3.5" style={{ gridTemplateColumns: "repeat(3, 72px)" }}>
          {KEYS.map((k, i) => (
            <button
              key={i}
              type="button"
              aria-label={k === "del" ? "Delete" : k ? `Digit ${k}` : undefined}
              onClick={() => press(k)}
              className={`h-[72px] w-[72px] cursor-pointer rounded-full border border-white/15 bg-white/[0.06] text-2xl font-medium ${k === "" ? "invisible" : ""}`}
            >
              {k === "del" ? "⌫" : k}
            </button>
          ))}
        </div>
        {bio && (
          <button type="button" onClick={tryFingerprint} className="mx-auto mt-5 flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-accent">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 11c0 3-1 5-2.5 7M8 15c.7-1 1-2.5 1-4a3 3 0 016 0c0 4-1 7-3 9.5M5 13c0-1 0-2 .4-3A7 7 0 0119 11c0 3-.5 5-1.5 7.5M3 17c.5-1.5 1-3 1-6a8 8 0 0115 0" />
            </svg>
            Use fingerprint
          </button>
        )}
        <button type="button" onClick={forgot} className="mt-5 cursor-pointer text-sm font-semibold text-accent underline">
          Forgot PIN? Login with password
        </button>
      </div>
    </div>
  );
}

export default LockScreen;
