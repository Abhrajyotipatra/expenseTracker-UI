// who is logged in on this device. Up to 3 accounts are kept, one of them is active.
// Plain functions (no React) so axios can use them too.
const LIST = "accounts";
export const MAX_ACCOUNTS = 3;

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(LIST)) || [];
  } catch {
    return [];
  }
};

const write = (list) => localStorage.setItem(LIST, JSON.stringify(list));

// tell AuthContext that something changed
const announce = () => window.dispatchEvent(new Event("session-changed"));

export const getAccounts = () => read();

export const getActiveUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

// makes one saved account the active one (token, refreshToken and user are what the rest of the app reads)
const activate = (account) => {
  localStorage.setItem("token", account.token);
  localStorage.setItem("refreshToken", account.refreshToken);
  localStorage.setItem("user", JSON.stringify({ _id: account._id, userName: account.userName, email: account.email }));
};

const clearActive = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
};

// after login: save the account and make it active. Returns false when 3 other accounts are already saved.
export const addAccount = (data) => {
  const list = read();
  const account = { _id: data.User._id, userName: data.User.userName, email: data.User.email, token: data.token, refreshToken: data.refreshToken };
  const index = list.findIndex((a) => a._id === account._id);
  if (index === -1 && list.length >= MAX_ACCOUNTS) return false;
  if (index === -1) list.push(account);
  else list[index] = account;
  write(list);
  activate(account);
  announce();
  return true;
};

// switch to another saved account; the lock screen is asked for that account
export const switchTo = (id) => {
  const account = read().find((a) => a._id === id);
  if (!account) return;
  localStorage.setItem(`forceLock:${id}`, "1");
  activate(account);
  announce();
};

// removes one account from this device. If it was the active one, the next saved account becomes active.
// Returns true when somebody is still signed in.
export const removeAccount = (id) => {
  const active = getActiveUser();
  const list = read().filter((a) => a._id !== id);
  write(list);
  if (active && active._id === id) {
    if (list.length) {
      localStorage.setItem(`forceLock:${list[0]._id}`, "1");
      activate(list[0]);
    } else clearActive();
  }
  announce();
  return !!localStorage.getItem("token");
};

export const getRefreshToken = () => localStorage.getItem("refreshToken");

// axios got a fresh access token: keep the saved copy in step
export const saveAccessToken = (token) => {
  localStorage.setItem("token", token);
  const active = getActiveUser();
  if (!active) return;
  write(read().map((a) => (a._id === active._id ? { ...a, token } : a)));
};
