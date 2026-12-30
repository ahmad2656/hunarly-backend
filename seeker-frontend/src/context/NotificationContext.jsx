import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { FiBell } from "react-icons/fi";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notificationService";
import { NOTIFICATION_TYPES } from "../utils/constants";
import { NOTIFICATION_TITLES } from "../utils/notificationTypes";

const TOKEN_KEY = "token";
const MAX_KEPT = 50;

export const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getNotifications()
      .then((res) => {
        if (!active) return;
        setNotifications(res.data.data.notifications);
        setUnreadCount(res.data.data.unreadCount);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  // One live connection per logged-in session; the server puts it in this user's room.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return undefined;

    const socket = io(process.env.REACT_APP_SOCKET_URL, { auth: { token } });

    const handleNew = (notification) => {
      setNotifications((prev) => [notification, ...prev].slice(0, MAX_KEPT));
      setUnreadCount((count) => count + 1);
      toast(
        <div className="toast-content">
          <strong>
            {NOTIFICATION_TITLES[notification.type] || "New notification"}
          </strong>
          <span>{notification.message}</span>
        </div>,
        {
          icon: <FiBell aria-hidden="true" />,
          className: "hunarly-toast hunarly-toast--info",
        },
      );
    };

    NOTIFICATION_TYPES.forEach((type) => socket.on(type, handleNew));

    return () => {
      NOTIFICATION_TYPES.forEach((type) => socket.off(type, handleNew));
      socket.disconnect();
    };
  }, []);

  const markAsRead = useCallback(async (notification) => {
    if (notification.isRead) return;
    setNotifications((prev) =>
      prev.map((item) =>
        item._id === notification._id ? { ...item, isRead: true } : item,
      ),
    );
    setUnreadCount((count) => Math.max(count - 1, 0));
    try {
      await markNotificationRead(notification._id);
    } catch {
      // The next page load corrects the count if this request failed.
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);
    try {
      await markAllNotificationsRead();
    } catch {
      // Same as above.
    }
  }, []);

  const value = useMemo(
    () => ({ notifications, unreadCount, loading, markAsRead, markAllAsRead }),
    [notifications, unreadCount, loading, markAsRead, markAllAsRead],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
