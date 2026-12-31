import api from "./axios";

// income of one month ("2026-12"), or of the current month when no month is given
export const getIncome = (month) => api.get("/savings/income", { params: month ? { month } : {} });

// every month that has its own income, plus the old single income as a fallback
export const getIncomes = () => api.get("/savings/incomes");

// sets the income of one month only
export const updateIncome = (monthlyIncome, month) => api.put("/savings/income", { monthlyIncome, month });

// savings kept outside the app (bank, FD, cash)
export const getAccounts = () => api.get("/savings/accounts");

export const createAccount = (data) => api.post("/savings/accounts", data);

export const deleteAccount = (id) => api.delete(`/savings/accounts/${id}`);

// data: { kind: "dep" | "wd" | "fix", amount, note }
export const addAccountEntry = (id, data) => api.post(`/savings/accounts/${id}/entries`, data);
