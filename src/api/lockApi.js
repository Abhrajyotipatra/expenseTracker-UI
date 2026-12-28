import api from "./axios";

export const setPin = (pin, currentPin) => api.post("/lock/pin", { pin, currentPin });

export const verifyPin = (pin) => api.post("/lock/verify", { pin });

export const removePin = (pin) => api.delete("/lock/pin", { data: { pin } });
