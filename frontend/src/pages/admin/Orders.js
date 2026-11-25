import React, { useEffect, useState } from "react";
import { Container, Table, Badge, Spinner, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";
import api from "../../api/axios";

const statusColors = {
  pending: "secondary",
  processing: "info",
  shipped: "primary",
  delivered: "success",
  cancelled: "danger",
};

const statusLabels = {
  pending: "قيد الانتظار",
  processing: "قيد المعالجة",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get("/orders/my");
        // استخراج المصفوفة أياً كان اسم المفتاح القادم من السيرفر
        const ordersList = Array.isArray(data)
          ? data
          : Array.isArray(data.orders)
          ? data.orders
          : Array.isArray(data.data)
          ? data.data
          : [];
        setOrders(ordersList);
      } catch (err) {
        setError(err.response?.data?.message || "حدث خطأ أثناء جلب الطلبات");
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <Container className="py-4">
      <h2 className="mb-4">طلباتي</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      {!Array.isArray(orders) || orders.length === 0 ? (
        <Alert variant="info">لا توجد طلبات سابقة.</Alert>
      ) : (
        <Table responsive bordered hover>
          <thead>
            <tr>
              <th>رقم الطلب</th>
              <th>التاريخ</th>
              <th>الإجمالي</th>
              <th>حالة الدفع</th>
              <th>حالة الطلب</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>{o._id?.slice(-8)}</td>
                <td>{new Date(o.createdAt).toLocaleDateString("ar-EG")}</td>
                <td>{Number(o.totalPrice || 0).toFixed(2)} $</td>
                <td>
                  <Badge bg={o.isPaid ? "success" : "warning"}>
                    {o.isPaid ? "مدفوع" : "غير مدفوع"}
                  </Badge>
                </td>
                <td>
                  <Badge bg={statusColors[o.status] || "secondary"}>
                    {statusLabels[o.status] || o.status}
                  </Badge>
                </td>
                <td>
                  <Link to={`/orders/${o._id}`}>عرض التفاصيل</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default Orders;