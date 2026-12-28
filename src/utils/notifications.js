// look and destination of each notification type
export const KINDS = {
  warn: { group: "budget", to: "/budget", color: "#FBBF24", bg: "rgba(251,191,36,.15)", icon: "M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0zM12 9v4M12 17h.01" },
  over: { group: "budget", to: "/budget", color: "#FCA5A5", bg: "rgba(248,113,113,.16)", icon: "M12 22a10 10 0 100-20 10 10 0 000 20zM15 9l-6 6M9 9l6 6" },
  rec: { group: "recurring", to: "/recurring", color: "#93C5FD", bg: "rgba(59,130,246,.18)", icon: "M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3" },
  big: { group: "other", to: "/expenses", color: "#C4B5FD", bg: "rgba(139,92,246,.18)", icon: "M7 17L17 7M7 7h10v10" },
  goal: { group: "goals", to: "/savings", color: "#6EE7B7", bg: "rgba(16,185,129,.16)", icon: "M22 11.1V12a10 10 0 11-5.9-9.1M22 4L12 14l-3-3" },
  sum: { group: "other", to: "/analytics", color: "#CBD5E1", bg: "rgba(148,163,184,.16)", icon: "M3 3v18h18M7 14l4-4 4 4 5-6" },
};

export const BELL = "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0";

// "5 min ago", "2 h ago", "3 days ago"
export function timeAgo(value) {
  const mins = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

// Today / Yesterday / Earlier
export function dayGroup(value) {
  const d = new Date(value);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (d >= start) return "Today";
  if (d >= new Date(start.getTime() - 86400000)) return "Yesterday";
  return "Earlier";
}
