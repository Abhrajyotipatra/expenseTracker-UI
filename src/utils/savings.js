import { formatCurrency } from "./format";

// shows a negative amount as -₹500 instead of ₹-500
export const formatSigned = (n) => (n < 0 ? "-" : "") + formatCurrency(Math.abs(n));
