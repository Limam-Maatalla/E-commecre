import React, { useEffect, useState } from "react";
import { Row, Col, Card, ListGroup, Badge, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import api from "../../api/axios";

const TYPE_ROUTE_MAP = {
  NEW_MERCHANT: { label: "اعتماد التاجر", to: "/admin/merchants-approval" },
  NEW_PRODUCT: { label: "اعتماد المنتج", to: "/admin/products-approval" },
  WALLET_TOPUP: { label: "مراجعة الشحن", to: "/admin/topup-approval" },
  NEW_ORDER: { label: "عرض الطلبات", to: "/admin/orders" },
  ADMIN_CREATED: { label: "إدارة المديرين", to: "/admin/users" },
  USER_STATUS_CHANGED: { label: "إدارة الحسابات", to: "/admin/users" },
};

const AdminOverview = () => {
  const [stats, setStats] = useState({ orders: 0, revenue: 0, products: 0 });
  const [activities, setActivities] = useState([]);

  const fetchDashboardData = async () => {
    try {
      const [ordersRes, productsRes, notifRes] = await Promise.all([
        api.get("/orders"),
        api.get("/products?limit=1"),
        api.get("/notifications").catch(() => ({ data: { notifications: [] } })),
      ]);

      const orders = ordersRes.data || [];
      const revenue = orders.filter((o) => o.isPaid).reduce((sum, o) => sum + o.totalPrice, 0);
      setStats({
        orders: orders.length,
        revenue,
        products: productsRes.data?.total || 0,
      });
      setActivities(notifRes.data?.notifications || []);
    } catch (err) {
      console.error("Error loading admin overview:", err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setActivities((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div dir="rtl">
      <h2 className="mb-4">لوحة التحكم ومراقبة النشاط</h2>
      <Row className="g-3 mb-4">
        <Col md={4}>
          <Card bg="primary" text="white">
            <Card.Body>
              <Card.Title>إجمالي الطلبات</Card.Title>
              <h3>{stats.orders}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card bg="success" text="white">
            <Card.Body>
              <Card.Title>الإيرادات</Card.Title>
              <h3>{stats.revenue.toFixed(2)} MRU</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card bg="info" text="white">
            <Card.Body>
              <Card.Title>عدد المنتجات</Card.Title>
              <h3>{stats.products}</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-sm">
        <Card.Header className="d-flex justify-content-between align-items-center fw-bold">
          <span>سجل النشاطات والموافقات في المنصة</span>
          <Button as={Link} to="/admin/users" size="sm" variant="outline-primary">
            + إضافة مدير مراقبة
          </Button>
        </Card.Header>
        <ListGroup variant="flush">
          {activities.length === 0 ? (
            <ListGroup.Item className="text-muted">لا توجد نشاطات مسجلة حالياً.</ListGroup.Item>
          ) : (
            activities.map((act) => {
              const action = TYPE_ROUTE_MAP[act.type];
              return (
                <ListGroup.Item
                  key={act._id}
                  className="d-flex flex-wrap justify-content-between align-items-center gap-2"
                >
                  <div>
                    <div className="fw-bold">
                      {act.title}{" "}
                      {!act.isRead && (
                        <Badge bg="danger" className="ms-1">
                          جديد
                        </Badge>
                      )}
                    </div>
                    <div className="text-muted small">{act.message}</div>
                    <small className="text-secondary">
                      {new Date(act.createdAt).toLocaleString("ar-MA")}
                    </small>
                  </div>
                  <div className="d-flex gap-2">
                    {action && (
                      <Button as={Link} to={action.to} size="sm" variant="primary">
                        {action.label}
                      </Button>
                    )}
                    {!act.isRead && (
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => handleMarkRead(act._id)}
                      >
                        تحديد كمقروء
                      </Button>
                    )}
                  </div>
                </ListGroup.Item>
              );
            })
          )}
        </ListGroup>
      </Card>
    </div>
  );
};

export default AdminOverview;