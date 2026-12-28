import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  clearNotifications,
  deleteNotification,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/notificationApi";
import { useSettings } from "./SettingsContext";

const NotificationContext = createContext();

// the bell, dropdown and Notifications page all read from here; refreshed every minute
export function NotificationProvider({ children }) {
  const { settings } = useSettings();
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await getNotifications();
      setItems(res.data.items);
    } catch {
      // keep the old list, the next poll tries again
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, [load]);

  // a changed setting (type switched on/off, new auto-delete days) changes the list
  const prefsKey = JSON.stringify([settings.notifPrefs, settings.autoDeleteDays]);
  useEffect(() => {
    load();
  }, [prefsKey, load]);

  const unread = items.filter((n) => !n.read).length;

  const markRead = async (id) => {
    setItems((list) => list.map((n) => (n._id === id ? { ...n, read: true } : n)));
    try {
      await markNotificationRead(id);
    } catch {
      load();
    }
  };

  const markAllRead = async () => {
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    try {
      await markAllNotificationsRead();
    } catch {
      load();
    }
  };

  const remove = async (id) => {
    setItems((list) => list.filter((n) => n._id !== id));
    try {
      await deleteNotification(id);
    } catch {
      load();
    }
  };

  const clearAll = async () => {
    setItems([]);
    try {
      await clearNotifications();
    } catch {
      load();
    }
  };

  return (
    <NotificationContext.Provider value={{ items, unread, loaded, reload: load, markRead, markAllRead, remove, clearAll }}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => useContext(NotificationContext);
