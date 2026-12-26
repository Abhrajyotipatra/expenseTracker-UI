import api from "./axios";

export const getTotalSpent = () => api.get("/summary/total-spent");

export const getCategoryWise = () => api.get("/summary/category-wise");

export const getMonthly = () => api.get("/summary/monthly");
