import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../common/Logo";
import AccountMenu from "../account/AccountMenu";
import { useNotifications } from "../../context/NotificationContext";
import { BELL } from "../../utils/notifications";

const navItems = [
  { label: "Dashboard", to: "/dashboard", icon: "M4 13h6V4H4zM14 20h6V11h-6zM14 4h6v4h-6zM4 20h6v-3H4z" },
  { label: "Expenses", to: "/expenses", icon: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" },
  { label: "Analytics", to: "/analytics", icon: "M4 20V10M10 20V4M16 20v-8M22 20H2" },
  { label: "Savings", to: "/savings", icon: "M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM3 7l2-3h12v3M16 13.5h.01" },
  { label: "Budget", to: "/budget", icon: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" },
  { label: "Recurring", to: "/recurring", icon: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" },
  { label: "Notifications", to: "/notifications", icon: BELL },
  { label: "Settings", to: "/settings", icon: "M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M14 4v4M8 10v4M16 16v4" },
];

function Icon({ d }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={d} />
    </svg>
  );
}

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuth();
  const { unread } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate(logout() ? "/dashboard" : "/login");
  };

  const toggleButton = (
    <button
      type="button"
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      onClick={() => setCollapsed(!collapsed)}
      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-soft"
    >
      <Icon d={collapsed ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} />
    </button>
  );

  return (
    <nav
      aria-label="Main"
      className={`hidden h-full shrink-0 flex-col md:flex overflow-y-auto overflow-x-hidden border-r border-white/10 bg-[rgba(var(--t-panel-rgb),0.62)] p-3 pt-4 backdrop-blur-xl ${
        collapsed ? "w-[76px]" : "w-[244px]"
      }`}
    >
      <div className="mb-6 flex flex-col items-center gap-3">
        <div className={`flex w-full items-center gap-2 ${collapsed ? "justify-center" : ""}`}>
          <Logo />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1 truncate text-base font-bold text-ink">ExpenseTracker</span>
              {toggleButton}
            </>
          )}
        </div>
        {collapsed && toggleButton}
      </div>

      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          aria-label={item.label}
          title={item.label}
          className={({ isActive }) =>
            `mb-1.5 flex items-center gap-2.5 rounded-[10px] px-3.5 py-2.5 text-sm ${
              collapsed ? "justify-center" : ""
            } ${isActive ? "bg-nb font-semibold text-accent" : "text-soft"}`
          }
        >
          <Icon d={item.icon} />
          {!collapsed && <span className="flex-1">{item.label}</span>}
          {item.to === "/notifications" && unread > 0 && (
            <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </NavLink>
      ))}

      <div className="mt-auto pt-4">
        <div className={`relative rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-lg ${collapsed ? "p-1.5" : "p-3.5"}`}>
          {!collapsed && <AccountMenu />}
          <button
            type="button"
            aria-label="Logout"
            title="Logout"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] bg-[#3b1219] p-2.5 text-sm font-semibold text-danger"
          >
            <Icon d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Sidebar;
