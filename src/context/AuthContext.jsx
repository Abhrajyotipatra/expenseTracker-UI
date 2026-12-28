import { createContext, useContext, useEffect, useState } from "react";
import { logoutApi } from "../api/authApi";
import { addAccount, getAccounts, getActiveUser, removeAccount, switchTo } from "../utils/session";

const AuthContext = createContext();

const snapshot = () => ({
  token: localStorage.getItem("token"),
  user: getActiveUser(),
  accounts: getAccounts(),
});

export function AuthProvider({ children }) {
  const [state, setState] = useState(snapshot);

  // session.js announces every change (login, switch, logout, expired session)
  useEffect(() => {
    const update = () => setState(snapshot());
    window.addEventListener("session-changed", update);
    return () => window.removeEventListener("session-changed", update);
  }, []);

  // backend sends { User, token, refreshToken } on login and register. Returns false if 3 accounts are already saved.
  const login = (data) => {
    const added = addAccount(data);
    if (!added) logoutApi(data.refreshToken).catch(() => {}); // do not leave a session open on the server
    return added;
  };

  // logs out the active account only. Returns true if another saved account is now active.
  const logout = () => {
    const user = getActiveUser();
    const account = getAccounts().find((a) => a._id === user?._id);
    if (account) logoutApi(account.refreshToken).catch(() => {});
    return user ? removeAccount(user._id) : false;
  };

  const switchAccount = (id) => switchTo(id);

  // remove another saved account from this device
  const removeSaved = (id) => {
    const account = getAccounts().find((a) => a._id === id);
    if (account) logoutApi(account.refreshToken).catch(() => {});
    removeAccount(id);
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, switchAccount, removeSaved }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
