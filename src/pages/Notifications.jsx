import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GlassCard from "../components/common/GlassCard";
import NotificationItem from "../components/notifications/NotificationItem";
import { useNotifications } from "../context/NotificationContext";
import { dayGroup, KINDS } from "../utils/notifications";
import { NotificationsSkeleton } from "../components/common/Skeletons";

const TABS = [
  ["all", "All"],
  ["unread", "Unread"],
  ["budget", "Budget"],
  ["recurring", "Recurring"],
  ["goals", "Goals"],
];

const matches = (tab, n) => {
  if (tab === "all") return true;
  if (tab === "unread") return !n.read;
  return KINDS[n.kind].group === tab;
};

function Notifications() {
  const { items, unread, loaded, markRead, markAllRead, remove, clearAll } = useNotifications();
  const [tab, setTab] = useState("all");
  const navigate = useNavigate();

  if (!loaded) return <NotificationsSkeleton />;

  const shown = items.filter((n) => matches(tab, n));

  const openItem = (item) => {
    if (!item.read) markRead(item._id);
    navigate(KINDS[item.kind].to);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold">Notifications</h1>
          <p className="mt-0.5 text-sub">{unread > 0 ? `${unread} unread` : "You are all caught up"}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={markAllRead} disabled={unread === 0} className="btn-ghost">
            Mark all read
          </button>
          <button type="button" onClick={clearAll} disabled={items.length === 0} className="btn-ghost">
            Clear all
          </button>
        </div>
      </div>

      <div className="noscroll mt-5 flex gap-2 overflow-x-auto pb-1.5">
        {TABS.map(([key, label]) => {
          const count = items.filter((n) => matches(key, n)).length;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
              className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm ${
                tab === key ? "border-bright bg-nb text-accent" : "border-white/10 bg-white/5 text-soft"
              }`}
            >
              {label} <span className="text-xs opacity-80">{count}</span>
            </button>
          );
        })}
      </div>

      {loaded && shown.length === 0 && <GlassCard className="mt-4 p-8 text-center text-sub">No notifications here</GlassCard>}

      {["Today", "Yesterday", "Earlier"].map((group) => {
        const list = shown.filter((n) => dayGroup(n.createdAt) === group);
        if (list.length === 0) return null;
        return (
          <section key={group}>
            <h2 className="mt-5 mb-2 text-xs font-semibold tracking-wide text-sub uppercase">{group}</h2>
            <GlassCard className="overflow-hidden">
              {list.map((n) => (
                <NotificationItem key={n._id} item={n} onOpen={openItem} onDelete={remove} />
              ))}
            </GlassCard>
          </section>
        );
      })}
    </>
  );
}

export default Notifications;
