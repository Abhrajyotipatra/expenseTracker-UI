export const CATEGORIES = [
  { name: "Food", color: "#2563EB" },
  { name: "Travel", color: "#F59E0B" },
  { name: "Shopping", color: "#10B981" },
  { name: "Bills", color: "#8B5CF6" },
  { name: "Other", color: "#EC4899" },
];

export const getCategoryColor = (name) =>
  CATEGORIES.find((c) => c.name === name)?.color || "#94A3B8";

export const PAYMENT_METHODS = ["UPI", "Card", "Cash", "Bank"];

// colours to pick from when creating a category
export const COLOR_CHOICES = [
  "#22D3EE", "#A78BFA", "#FBBF24", "#F472B6", "#34D399", "#F87171", "#60A5FA", "#FB923C",
  "#A3E635", "#2DD4BF", "#E879F9", "#94A3B8", "#FDE047", "#818CF8", "#F43F5E", "#14B8A6",
];
