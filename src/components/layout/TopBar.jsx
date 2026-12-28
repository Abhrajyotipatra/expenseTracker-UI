import { Link, useLocation } from "react-router-dom";
import NotificationBell from "../notifications/NotificationBell";
import Avatar from "../common/Avatar";

// big screens only: bell + profile picture on the right of every page
function TopBar() {
  const { pathname } = useLocation();
  const onSettings = pathname === "/settings";
  return (
    <header className="hidden shrink-0 items-center justify-end gap-3 px-6 pt-3.5 pb-4 md:flex">
      <NotificationBell />
      <Link
        to="/settings"
        aria-label="Settings"
        className={`rounded-full border-2 ${onSettings ? "border-bright" : "border-transparent"}`}
      >
        <Avatar size={36} />
      </Link>
    </header>
  );
}

export default TopBar;
