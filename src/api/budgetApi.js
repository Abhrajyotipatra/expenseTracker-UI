import api from "./axios";

export const getBudgets = () => api.get("/budgets");

export const setBudget = (category, limit) => api.put(`/budgets/${encodeURIComponent(category)}`, { limit });

export const removeBudget = (category) => api.delete(`/budgets/${encodeURIComponent(category)}`);
