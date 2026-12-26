import api from "./axios";

export const getIncome = () => api.get("/savings/income");

export const updateIncome = (monthlyIncome) => api.put("/savings/income", { monthlyIncome });
