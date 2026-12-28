import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import GlassCard from "../components/common/GlassCard";
import AccountList from "../components/account/AccountList";
import { useNotifications } from "../context/NotificationContext";
import { BELL } from "../utils/notifications";

const items = [
  { label: "Savings", note: "Income, goals and what you saved", to: "/savings", icon: "M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM3 7l2-3h12v3M16 13.5h.01" },
  { label: "Recurring", note: "Rent, subscriptions, fixed bills", to: "/recurring", icon: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" },
  { label: "Notifications", note: "Budget alerts, goals, summaries", to: "/notifications", icon: BELL },
  { label: "Settings", note: "Profile, theme, notifications, categories", to: "/settings", icon: "M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M14 4v4M8 10v4M16 16v4" },
];

// phone only: the pages that do not fit in the bottom tabs
function More() {
  const { logout } = useAuth();
  const { unread } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate(logout() ? "/dashboard" : "/login");
  };

  return (
    <>
      <h1 className="text-2xl font-semibold">More</h1>
      <p className="mt-0.5 text-sub">Everything else lives here</p>

      <GlassCard className="mt-4 overflow-hidden">
        {items.map((item) => (
          <Link key={item.to} to={item.to} className="flex items-center gap-3.5 border-b border-[#243049] px-4 py-3.5 last:border-b-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={item.icon} />
            </svg>
            <div className="flex-1">
              <div className="font-semibold">{item.label}</div>
              <div className="text-xs text-sub">{item.note}</div>
            </div>
            {item.to === "/notifications" && unread > 0 && (
              <span className="flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">{unread}</span>
            )}
            <span className="text-sub">›</span>
          </Link>
        ))}
      </GlassCard>

      <h2 className="mt-5 mb-2 text-xs font-semibold tracking-wide text-sub uppercase">Accounts on this phone</h2>
      <GlassCard className="overflow-hidden">
        <AccountList />
      </GlassCard>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#3b1219] p-3.5 font-semibold text-danger"
      >
        Logout
      </button>
    </>
  );
}

export default More;
