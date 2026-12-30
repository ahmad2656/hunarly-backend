import { useState } from "react";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import {
  FiCheckCircle,
  FiClock,
  FiTarget,
  FiUserPlus,
  FiXCircle,
} from "react-icons/fi";
import PageHeader from "../components/common/PageHeader";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import notificationsIcon from "../assets/icons/notifications.webp";
import { useNotifications } from "../hooks/useNotifications";
import { NOTIFICATION_TITLES } from "../utils/notificationTypes";
import { timeAgo } from "../utils/format";

const TYPE_STYLE = {
  recommendedJob: { icon: FiTarget, tone: "mint" },
  newApplication: { icon: FiUserPlus, tone: "gold" },
  applicationStatus: { icon: FiCheckCircle, tone: "blue" },
  applicationReminder: { icon: FiClock, tone: "gold" },
  applicationClosed: { icon: FiXCircle, tone: "red" },
};

const groupLabel = (value) => {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return "Earlier";
};

const Notifications = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } =
    useNotifications();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");

  const list =
    filter === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  const groups = list.reduce((acc, notification) => {
    const label = groupLabel(notification.createdAt);
    (acc[label] = acc[label] || []).push(notification);
    return acc;
  }, {});

  const open = (notification) => {
    markAsRead(notification);
    if (notification.link) navigate(notification.link);
  };

  return (
    <section className="notifications">
      <PageHeader
        title="Notifications"
        subtitle="New job matches, application updates and reminders."
        icon={notificationsIcon}
      />

      <div className="notif-toolbar">
        <div
          className="app-tabs"
          role="group"
          aria-label="Filter notifications"
        >
          <button
            type="button"
            className={clsx("app-tab", filter === "all" && "app-tab--active")}
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            All
            <span className="app-tab__count">{notifications.length}</span>
          </button>
          <button
            type="button"
            className={clsx(
              "app-tab",
              filter === "unread" && "app-tab--active",
            )}
            aria-pressed={filter === "unread"}
            onClick={() => setFilter("unread")}
          >
            Unread
            <span className="app-tab__count">{unreadCount}</span>
          </button>
        </div>
        <button
          type="button"
          className="notif-mark-all"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          Mark all as read
        </button>
      </div>

      {loading && <Loader label="Loading notifications" />}

      {!loading && list.length === 0 && (
        <EmptyState
          title={
            filter === "unread"
              ? "You're all caught up"
              : "No notifications yet"
          }
          text={
            filter === "unread"
              ? "New matches and replies from employers will show here."
              : "We'll tell you when a job matches 60% or more of your profile, and every time an employer updates your application."
          }
        />
      )}

      {!loading &&
        Object.entries(groups).map(([label, items]) => (
          <section key={label} className="notif-group" aria-label={label}>
            <h2 className="notif-group__title">{label}</h2>
            <ul className="notif-list">
              {items.map((notification) => {
                const style =
                  TYPE_STYLE[notification.type] || TYPE_STYLE.applicationStatus;
                const Icon = style.icon;
                return (
                  <li key={notification._id}>
                    <button
                      type="button"
                      className={clsx(
                        "notif",
                        !notification.isRead && "notif--unread",
                      )}
                      onClick={() => open(notification)}
                    >
                      <span
                        className={clsx(
                          "notif__icon",
                          `notif__icon--${style.tone}`,
                        )}
                      >
                        <Icon aria-hidden="true" />
                      </span>
                      <span className="notif__body">
                        <b>
                          {NOTIFICATION_TITLES[notification.type] ||
                            "Notification"}
                        </b>
                        <span>{notification.message}</span>
                      </span>
                      <span className="notif__time">
                        {timeAgo(notification.createdAt)}
                      </span>
                      {!notification.isRead && (
                        <span className="notif__dot">
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
    </section>
  );
};

export default Notifications;
