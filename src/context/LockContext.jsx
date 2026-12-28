import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { useSettings } from "./SettingsContext";
import LockScreen from "../components/lock/LockScreen";

const LockContext = createContext();

const GRACE_OPEN = 15000; // "every time the app opens": coming back within 15 seconds does not lock

// "open" | "1" | "5" minutes away, saved per device
const readAfter = () => localStorage.getItem("lockAfter") || "open";
const awayLimit = (after) => (after === "open" ? GRACE_OPEN : Number(after) * 60000);

export function LockProvider({ children }) {
  const { user } = useAuth();
  const { settings, loaded } = useSettings();
  const id = user?._id;
  const [after, setAfterState] = useState(readAfter);
  const [hasPin, setHasPin] = useState(() => localStorage.getItem(`pinOn:${id}`) === "1");
  const afterRef = useRef(after);
  const hasPinRef = useRef(hasPin);
  afterRef.current = after;
  hasPinRef.current = hasPin;

  // when the app opens: locked if there is a PIN and (it is "every open", or it was away too long, or the account was just switched to)
  const [locked, setLocked] = useState(() => {
    const forced = localStorage.getItem(`forceLock:${id}`);
    localStorage.removeItem(`forceLock:${id}`);
    if (localStorage.getItem(`pinOn:${id}`) !== "1") return false;
    if (forced) return true;
    const away = Date.now() - (Number(localStorage.getItem(`lastSeen:${id}`)) || 0);
    return away > awayLimit(readAfter()) || readAfter() === "open";
  });

  // the server knows the truth (PIN set or removed on another device)
  useEffect(() => {
    if (!loaded) return;
    setHasPin(settings.hasPin);
    localStorage.setItem(`pinOn:${id}`, settings.hasPin ? "1" : "0");
    if (!settings.hasPin) setLocked(false);
  }, [loaded, settings.hasPin, id]);

  // remember when the app was last used, and lock again after being away
  useEffect(() => {
    let hiddenAt = 0;
    const stamp = () => localStorage.setItem(`lastSeen:${id}`, String(Date.now()));
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        stamp();
      } else if (hiddenAt && hasPinRef.current && Date.now() - hiddenAt > awayLimit(afterRef.current)) {
        setLocked(true);
      }
    };
    const timer = setInterval(() => document.visibilityState === "visible" && stamp(), 5000);
    stamp();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", stamp);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", stamp);
    };
  }, [id]);

  const setAfter = (value) => {
    localStorage.setItem("lockAfter", value);
    setAfterState(value);
  };

  const lockNow = useCallback(() => setLocked(true), []);
  const unlock = useCallback(() => setLocked(false), []);

  return (
    <LockContext.Provider value={{ locked, hasPin, after, setAfter, lockNow, unlock }}>
      {children}
      {locked && hasPin && <LockScreen />}
    </LockContext.Provider>
  );
}

export const useLock = () => useContext(LockContext);
