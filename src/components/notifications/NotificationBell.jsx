import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useNotifications } from "../../context/NotificationContext";
import { BELL, KINDS } from "../../utils/notifications";
import NotificationItem from "./NotificationItem";

// bell with the red unread badge. On phones it opens the Notifications page, on big screens a dropdown.
function NotificationBell({ page = false }) {
  const { items, unread, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (box.current && !box.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const openItem = (item) => {
    if (!item.read) markRead(item._id);
    setOpen(false);
    navigate(KINDS[item.kind].to);
  };

  const icon = (
    <>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={BELL} />
      </svg>
      {unread > 0 && (
        <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </>
  );
  const buttonClass =
    "relative flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-[rgba(var(--t-g1),0.35)] bg-white/[0.06] text-soft";

  if (page) {
    return (
      <Link to="/notifications" aria-label={`Notifications, ${unread} unread`} className={buttonClass}>
        {icon}
      </Link>
    );
  }

  return (
    <div ref={box} className="relative">
      <button type="button" aria-label={`Notifications, ${unread} unread`} aria-expanded={open} onClick={() => setOpen(!open)} className={buttonClass}>
        {icon}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[380px] overflow-hidden rounded-2xl border border-white/10 bg-panel shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
            <span className="font-semibold">Notifications</span>
            {unread > 0 && (
              <button type="button" onClick={markAllRead} className="cursor-pointer text-[13px] text-accent">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-sub">No notifications yet</p>}
            {items.slice(0, 5).map((n) => (
              <NotificationItem key={n._id} item={n} onOpen={openItem} />
            ))}
          </div>
          <Link to="/notifications" onClick={() => setOpen(false)} className="block border-t border-white/[0.08] px-4 py-3 text-center text-sm font-semibold text-accent">
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
