const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const formatCurrency = (n) => "₹" + Number(n).toLocaleString("en-IN");

// dates are stored at midnight UTC, so read them in UTC to avoid shifting the day
export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const formatMonth = (year, month) => `${MONTHS[month - 1]} ${year}`;

const pad = (n) => String(n).padStart(2, "0");

// "YYYY-MM-DD" in local time
export const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// first and last day of the month that contains `d`, as "YYYY-MM-DD"
export const monthRange = (d) => ({
  start: dateKey(new Date(d.getFullYear(), d.getMonth(), 1)),
  end: dateKey(new Date(d.getFullYear(), d.getMonth() + 1, 0)),
});
