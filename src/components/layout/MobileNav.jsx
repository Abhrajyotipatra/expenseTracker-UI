import { Link, NavLink, useLocation } from "react-router-dom";
import { useExpenseModal } from "../../context/ExpenseModalContext";
import Logo from "../common/Logo";
import Avatar from "../common/Avatar";
import NotificationBell from "../notifications/NotificationBell";

const tabs = [
  { label: "Home", to: "/dashboard", icon: "M4 13h6V4H4zM14 20h6V11h-6zM14 4h6v4h-6zM4 20h6v-3H4z" },
  { label: "Expenses", to: "/expenses", icon: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" },
  { label: "Analytics", to: "/analytics", icon: "M4 20V10M10 20V4M16 20v-8M22 20H2" },
  { label: "Budget", to: "/budget", icon: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" },
  { label: "More", to: "/more", icon: "M4 7h16M4 12h16M4 17h16" },
];

// pages that live under the More tab
const morePages = ["/more", "/savings", "/recurring", "/notifications", "/settings"];

// top bar, bottom tabs and the + button. Shown only on phones (the sidebar is used on bigger screens).
function MobileNav() {
  const { openAdd } = useExpenseModal();
  const { pathname } = useLocation();
  const showAdd = pathname === "/dashboard" || pathname === "/expenses";

  return (
    <div className="md:hidden">
      <header className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[rgba(var(--t-panel-rgb),0.7)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Logo />
          <span className="text-base font-bold">ExpenseTracker</span>
        </div>
        <div className="flex items-center gap-2.5">
          <NotificationBell page />
          <Link
            to="/settings"
            aria-label="Settings"
            className={`rounded-full border-2 ${pathname === "/settings" ? "border-bright" : "border-transparent"}`}
          >
            <Avatar size={34} />
          </Link>
        </div>
      </header>

      {showAdd && (
        <button
          type="button"
          aria-label="Add expense"
          onClick={openAdd}
          className="fixed right-4 bottom-[92px] z-40 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-brand shadow-[0_8px_24px_rgba(var(--t-g1),0.5)]"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      )}

      <nav
        aria-label="Main"
        className="fixed right-0 bottom-0 left-0 z-40 grid grid-cols-5 border-t border-white/10 bg-[rgba(var(--t-panel-rgb),0.95)] px-1.5 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur-xl"
      >
        {tabs.map((t) => {
          const active = t.to === "/more" ? morePages.includes(pathname) : pathname === t.to;
          return (
            <NavLink
              key={t.to}
              to={t.to}
              className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] ${
                active ? "bg-nb font-semibold text-accent" : "text-soft"
              }`}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={t.icon} />
              </svg>
              {t.label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

export default MobileNav;
