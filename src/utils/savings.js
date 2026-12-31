import { formatCurrency } from "./format";

// shows a negative amount as -₹500 instead of ₹-500
export const formatSigned = (n) => (n < 0 ? "-" : "") + formatCurrency(Math.abs(n));

// "2026-12" for a year and a month number (1 to 12)
export const monthKey = (year, month) => `${year}-${String(month).padStart(2, "0")}`;

// income of one month. Its own income if it has one, else the latest earlier month,
// else the old single income (legacy). Same rule as the server.
export const incomeOf = (items, legacy, month) => {
  const own = items.find((i) => i.month === month);
  if (own) return { amount: own.amount, own: true, from: null };
  const earlier = items.filter((i) => i.month < month).sort((a, b) => (a.month < b.month ? 1 : -1))[0];
  if (earlier) return { amount: earlier.amount, own: false, from: earlier.month };
  return { amount: legacy, own: false, from: null };
};
