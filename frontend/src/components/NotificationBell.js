import React, { useState, useEffect } from "react";
import { Dropdown, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get("/notifications");
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      console.error("خطأ في جلب الإشعارات");
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // تحديث كل 15 ثانية
    return () => clearInterval(interval);
  }, []);

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      await api.patch(`/notifications/${notif._id}/read`);
      fetchNotifications();
    }

    if (notif.type === "NEW_MERCHANT") navigate("/admin/merchants-approval");
    else if (notif.type === "NEW_PRODUCT") navigate("/admin/products-approval");
    else if (notif.type === "MERCHANT_APPROVED" || notif.type === "PRODUCT_APPROVED") {
      navigate("/merchant/dashboard");
    }
  };

  return (
    <Dropdown align="end" className="mx-2">
      <Dropdown.Toggle variant="light" id="dropdown-notifications" className="position-relative">
        🔔
        {unreadCount > 0 && (
          <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle">
            {unreadCount}
          </Badge>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu style={{ width: "320px", maxHeight: "400px", overflowY: "auto" }}>
        <Dropdown.Header>الإشعارات ({unreadCount} غير مقروء)</Dropdown.Header>
        {notifications.length === 0 ? (
          <Dropdown.ItemText className="text-muted text-center py-3">
            لا توجد إشعارات حالياً
          </Dropdown.ItemText>
        ) : (
          notifications.map((notif) => (
            <Dropdown.Item
              key={notif._id}
              onClick={() => handleNotificationClick(notif)}
              className={`border-bottom py-2 text-wrap ${!notif.isRead ? "bg-light fw-bold" : ""}`}
            >
              <div className="small text-primary">{notif.title}</div>
              <div className="small text-dark">{notif.message}</div>
              <div className="text-muted" style={{ fontSize: "0.7rem" }}>
                {new Date(notif.createdAt).toLocaleString("ar-EG")}
              </div>
            </Dropdown.Item>
          ))
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationBell;