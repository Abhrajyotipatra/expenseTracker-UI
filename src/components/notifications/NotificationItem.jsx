import { KINDS, timeAgo } from "../../utils/notifications";

// one row, used in the bell dropdown and on the Notifications page
function NotificationItem({ item, onOpen, onDelete }) {
  const kind = KINDS[item.kind];
  return (
    <div
      className={`flex items-start gap-3 border-b border-white/[0.06] px-4 py-3 last:border-b-0 ${
        item.read ? "" : "bg-[rgba(var(--t-g1),0.08)]"
      }`}
    >
      <button type="button" onClick={() => onOpen(item)} className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ background: kind.bg, color: kind.color }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={kind.icon} />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className={`truncate text-sm ${item.read ? "font-medium" : "font-semibold"}`}>{item.title}</span>
            {!item.read && <span aria-label="Unread" className="h-2 w-2 shrink-0 rounded-full bg-bright" />}
          </span>
          <span className="mt-0.5 block text-[13px] text-soft">{item.message}</span>
          <span className="mt-1 block text-xs text-sub">{timeAgo(item.createdAt)}</span>
        </span>
      </button>
      {onDelete && (
        <button type="button" aria-label="Delete notification" onClick={() => onDelete(item._id)} className="cursor-pointer p-1 text-sub hover:text-ink">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default NotificationItem;
