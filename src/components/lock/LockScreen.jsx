import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyPin } from "../../api/lockApi";
import { useAuth } from "../../context/AuthContext";
import { useLock } from "../../context/LockContext";
import { biometricSupported, unlockWithBiometric } from "../../utils/biometric";
import Avatar from "../common/Avatar";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "bio", "0", "del"];
const methodKey = (id) => `lockMethod:${id}`;

// a tiny buzz on phones that support it
const buzz = (pattern) => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // not supported, ignore
  }
};

function FingerprintIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 11c0 3-1 5-2.5 7M8 15c.7-1 1-2.5 1-4a3 3 0 016 0c0 4-1 7-3 9.5M5 13c0-1 0-2 .4-3A7 7 0 0119 11c0 3-.5 5-1.5 7.5M3 17c.5-1.5 1-3 1-6a8 8 0 0115 0" />
    </svg>
  );
}

// full screen lock. PIN and fingerprint are separate: the user may use one or both.
// With both, the method used last time opens first, and a link switches to the other.
function LockScreen() {
  const { user, logout } = useAuth();
  const { unlock, hasPin, hasBio } = useLock();
  const navigate = useNavigate();
  const [supported, setSupported] = useState(null);
  const [view, setView] = useState(null); // "pin" | "bio" | null = not chosen yet
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);
  const [hot, setHot] = useState("");
  const [bioFails, setBioFails] = useState(0);
  const [scanning, setScanning] = useState(false);
  const autoTried = useRef(false);

  useEffect(() => {
    let alive = true;
    biometricSupported().then((ok) => alive && setSupported(ok));
    return () => {
      alive = false;
    };
  }, []);

  const bioAvail = hasBio && supported === true;

  // choose the first screen once we know what this device can do
  const start = supported === null ? null : bioAvail && hasPin ? (localStorage.getItem(methodKey(user._id)) === "pin" ? "pin" : "bio") : bioAvail ? "bio" : "pin";
  const current = view || start;

  const finish = (method) => {
    localStorage.setItem(methodKey(user._id), method);
    unlock();
  };

  const tryFingerprint = async (auto = false) => {
    if (scanning) return;
    setError("");
    setScanning(true);
    try {
      await unlockWithBiometric(user._id);
      finish("bio");
    } catch {
      if (!auto) {
        const fails = bioFails + 1;
        setBioFails(fails);
        buzz(60);
        setError(fails >= 3 ? (hasPin ? "Fingerprint did not work. Please use your PIN." : "Fingerprint did not work. Login with your password.") : "Fingerprint did not match. Try again.");
      }
    } finally {
      setScanning(false);
    }
  };

  // the fingerprint dialog opens by itself, like in other apps
  useEffect(() => {
    if (current === "bio" && !autoTried.current) {
      autoTried.current = true;
      tryFingerprint(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const check = async (value) => {
    setBusy(true);
    try {
      await verifyPin(value);
      finish("pin");
    } catch (err) {
      const data = err.response?.data;
      if (data?.loggedOut) {
        navigate(logout() ? "/dashboard" : "/login");
        return;
      }
      const left = data?.triesLeft;
      setError(left ? `Wrong PIN. ${left} ${left === 1 ? "try" : "tries"} left.` : data?.message || "Could not check the PIN. Try again.");
      setPin("");
      setShake(true);
      buzz([60, 40, 60]);
      setTimeout(() => setShake(false), 450);
    } finally {
      setBusy(false);
    }
  };

  const flash = (k) => {
    setHot(k);
    setTimeout(() => setHot((h) => (h === k ? "" : h)), 140);
  };

  const press = (k) => {
    if (busy || current !== "pin") return;
    flash(k);
    buzz(12);
    setError("");
    if (k === "del") return setPin(pin.slice(0, -1));
    if (pin.length < 4) setPin(pin + k);
  };

  const submit = () => {
    if (pin.length === 4 && !busy) check(pin);
  };

  const switchTo = (next) => {
    setError("");
    setPin("");
    setView(next);
    if (next === "bio") tryFingerprint(true);
  };

  // keyboard on the laptop
  useEffect(() => {
    const onKey = (e) => {
      if (current !== "pin") return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
      else if (e.key === "Enter") submit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const forgot = () => {
    logout();
    navigate("/login");
  };

  const ready = pin.length === 4 && !busy;

  return (
    <div role="dialog" aria-modal="true" aria-label="App locked" className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-6" style={{ background: "radial-gradient(circle at 25% -5%, rgba(var(--t-g1),0.5), transparent 40%), radial-gradient(circle at 100% 100%, rgba(var(--t-g2),0.45), transparent 40%), var(--t-bg)" }}>
      <div className="w-full max-w-[320px] text-center">
        <Avatar size={64} className="mx-auto" />
        <div className="mt-3.5 text-xl font-bold">Welcome back, {user.userName}</div>
        <div className="mt-1 text-[13px] text-sub">{user.email}</div>

        {current === null && <div className="mt-10 text-sm text-sub">Checking...</div>}

        {current === "pin" && (
          <>
            <div className="mt-5 text-sm text-soft">Enter your PIN</div>
            <div className={`mt-3.5 flex justify-center gap-3.5 ${shake ? "pin-shake" : ""}`}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-3.5 w-3.5 rounded-full border-2 border-accent transition-colors ${i < pin.length ? "dot-pop bg-accent" : ""}`} />
              ))}
            </div>
            <div role="alert" className="mt-3 min-h-5 text-[13px] text-danger">
              {error}
            </div>
            <div className="mt-2 grid justify-center gap-3.5" style={{ gridTemplateColumns: "repeat(3, 72px)" }}>
              {KEYS.map((k) => {
                if (k === "bio" && !bioAvail) return <span key={k} className="h-[72px] w-[72px]" />;
                const isBio = k === "bio";
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={busy}
                    aria-label={k === "del" ? "Delete" : isBio ? "Use fingerprint" : `Digit ${k}`}
                    onClick={() => (isBio ? switchTo("bio") : press(k))}
                    className={`padkey h-[72px] w-[72px] cursor-pointer rounded-full border border-white/15 bg-white/[0.06] text-2xl font-medium ${hot === k ? "padkey-hot" : ""} ${isBio ? "flex items-center justify-center text-accent" : ""}`}
                  >
                    {k === "del" ? "⌫" : isBio ? <FingerprintIcon /> : k}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-label={busy ? "Checking" : "Unlock"}
              disabled={!ready}
              onClick={submit}
              className={`mx-auto mt-5 flex h-[72px] w-[72px] items-center justify-center rounded-full border text-white transition-all ${ready ? "cursor-pointer border-transparent bg-brand shadow-[0_6px_24px_rgba(var(--t-g1),0.5)] active:scale-90" : "cursor-default border-white/10 bg-white/[0.08] text-white/40"}`}
            >
              {busy ? (
                <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-white/30 border-t-white" />
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              )}
            </button>
          </>
        )}

        {current === "bio" && (
          <>
            <div className="mt-5 text-sm text-soft">Unlock with your fingerprint or face</div>
            <button
              type="button"
              onClick={() => tryFingerprint(false)}
              aria-label="Use fingerprint"
              className={`mx-auto mt-7 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-accent transition-transform active:scale-90 ${scanning ? "animate-pulse shadow-[0_0_0_10px_rgba(var(--t-g1),0.2)]" : ""}`}
            >
              <FingerprintIcon size={46} />
            </button>
            <div className="mt-4 text-[13px] text-sub">{scanning ? "Waiting for your fingerprint..." : "Tap the fingerprint to try again"}</div>
            <div role="alert" className="mt-3 min-h-5 text-[13px] text-danger">
              {error}
            </div>
            {hasPin && (
              <button type="button" onClick={() => switchTo("pin")} className="mt-3 cursor-pointer text-sm font-semibold text-accent">
                Use PIN instead
              </button>
            )}
          </>
        )}

        <button type="button" onClick={forgot} className="mt-5 cursor-pointer text-sm font-semibold text-accent underline">
          {hasPin ? "Forgot PIN? Login with password" : "Login with password"}
        </button>
      </div>
    </div>
  );
}

export default LockScreen;
