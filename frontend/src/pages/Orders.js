import React, { useEffect, useState } from "react";
import api from '../api/axios'; 
import { Container, Table, Badge, Spinner, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";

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

  useEffect(() => {
    api.get("/orders/my")
      .then((res) => {
        // نتحقق مما إذا كانت البيانات قادمة مباشرة كـ Array أو داخل كائن (مثل res.data.data)
        const fetchedData = Array.isArray(res.data) 
          ? res.data 
          : (res.data.data || res.data.orders || []);
        
        setOrders(fetchedData);
      })
      .catch((err) => {
        console.log("Error fetching orders:", err);
        setOrders([]); // في حال حدوث خطأ، نجعلها مصفوفة فارغة لتجنب الانهيار
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" /></div>;

  return (
    <Container className="py-4">
      <h2 className="mb-4">طلباتي</h2>
      {/* حماية تامة للتأكد من أن orders مصفوفة وليست فارغة */}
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
                <td>{o._id ? o._id.slice(-8) : "---"}</td>
                <td>{o.createdAt ? new Date(o.createdAt).toLocaleDateString("ar-EG") : "---"}</td>
                <td>{o.totalPrice ? o.totalPrice.toFixed(2) : "0.00"} $</td>
                <td>
                  <Badge bg={o.isPaid ? "success" : "warning"}>{o.isPaid ? "مدفوع" : "غير مدفوع"}</Badge>
                </td>
                <td>
                  <Badge bg={statusColors[o.status] || "secondary"}>{statusLabels[o.status] || o.status}</Badge>
                </td>
                <td><Link to={`/orders/${o._id}`}>عرض التفاصيل</Link></td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default Orders;