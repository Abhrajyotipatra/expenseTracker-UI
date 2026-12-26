import api from "./axios";

export const getGoals = () => api.get("/goals");

export const createGoal = (data) => api.post("/goals", data);

export const addToGoal = (id, amount) => api.put(`/goals/${id}/add`, { amount });

export const markGoalUsed = (id, data) => api.put(`/goals/${id}/use`, data);

export const deleteGoal = (id) => api.delete(`/goals/${id}`);
