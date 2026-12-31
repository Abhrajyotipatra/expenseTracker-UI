// the 7 dark themes: page colour, three glow colours, button colour, active-item colours
export const THEMES = [
  { key: "midnight", name: "Midnight Blue", bg: "#0B1020", g1: [59, 130, 246], g2: [124, 58, 237], g3: [34, 211, 238], accent: "#2563EB", nb: "#1E2A52", nf: "#93C5FD" },
  { key: "aurora", name: "Aurora Green", bg: "#06130F", g1: [16, 185, 129], g2: [20, 184, 166], g3: [132, 204, 22], accent: "#047857", nb: "#103A2D", nf: "#6EE7B7" },
  { key: "sunset", name: "Sunset", bg: "#180E12", g1: [249, 115, 22], g2: [236, 72, 153], g3: [245, 158, 11], accent: "#C2410C", nb: "#43210F", nf: "#FDBA74" },
  { key: "royal", name: "Royal Purple", bg: "#120A21", g1: [139, 92, 246], g2: [217, 70, 239], g3: [99, 102, 241], accent: "#7C3AED", nb: "#2E1F58", nf: "#C4B5FD" },
  { key: "ocean", name: "Ocean Cyan", bg: "#051520", g1: [6, 182, 212], g2: [14, 165, 233], g3: [45, 212, 191], accent: "#0E7490", nb: "#0B3A4A", nf: "#67E8F9" },
  { key: "graphite", name: "Graphite", bg: "#0E0F12", g1: [148, 163, 184], g2: [100, 116, 139], g3: [71, 85, 105], accent: "#475569", nb: "#272D38", nf: "#CBD5E1" },
  { key: "gold", name: "Golden Yellow", bg: "#16120A", g1: [234, 179, 8], g2: [202, 138, 4], g3: [250, 204, 21], accent: "#A16207", nb: "#3D2F0A", nf: "#FDE047" },
];

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// pop-up / dropdown background: page colour mixed with a little of the glow colour
const panelOf = (t) => {
  const bg = hexToRgb(t.bg);
  return `rgb(${bg.map((c, i) => Math.round(c * 0.9 + t.g1[i] * 0.07 + 255 * 0.03 + 6)).join(",")})`;
};

// sets the css variables that theme.css and the components read
export function applyTheme(key) {
  const t = THEMES.find((x) => x.key === key) || THEMES[0];
  const s = document.documentElement.style;
  s.setProperty("--t-bg", t.bg);
  s.setProperty("--t-g1", t.g1.join(","));
  s.setProperty("--t-g2", t.g2.join(","));
  s.setProperty("--t-g3", t.g3.join(","));
  s.setProperty("--t-accent", t.accent);
  s.setProperty("--t-nb", t.nb);
  s.setProperty("--t-nf", t.nf);
  s.setProperty("--t-panel", panelOf(t));
  s.setProperty("--t-panel-rgb", panelOf(t).slice(4, -1));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.bg);
  try {
    localStorage.setItem("theme", t.key);
  } catch {
    // storage not available, the theme still applies for this visit
  }
}

export const savedTheme = () => {
  try {
    return localStorage.getItem("theme") || "midnight";
  } catch {
    return "midnight";
  }
};
