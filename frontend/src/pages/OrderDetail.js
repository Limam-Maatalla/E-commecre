import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Container, Row, Col, ListGroup, Card, Spinner, Alert, Badge } from "react-bootstrap";
import api from "../api/axios";

const OrderDetail = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`).then((res) => setOrder(res.data.order)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-5"><Spinner animation="border" /></div>;
  if (!order) return <Alert variant="danger">الطلب غير موجود</Alert>;

  return (
    <Container className="py-4" dir="rtl">
      {searchParams.get("success") && (
        <Alert variant="success">تم الدفع بنجاح! سيتم تحديث حالة الطلب خلال لحظات.</Alert>
      )}
      <h2 className="mb-4">تفاصيل الطلب #{order._id.slice(-8)}</h2>
      <Row>
        <Col md={7}>
          <ListGroup className="mb-3">
            <ListGroup.Item>
              <h5>عنوان الشحن</h5>
              <p className="mb-0">
                {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.country} - {order.shippingAddress.postalCode}
              </p>
            </ListGroup.Item>
            <ListGroup.Item>
              <h5>حالة الدفع</h5>
              <Badge bg={order.isPaid ? "success" : "warning"}>{order.isPaid ? "مدفوع عبر المحفظة" : "غير مدفوع"}</Badge>
            </ListGroup.Item>
            <ListGroup.Item>
              <h5>المنتجات</h5>
              {order.items.map((item) => (
                <div key={item.product} className="d-flex justify-content-between py-1">
                  <span>{item.name} × {item.quantity}</span>
                  <span>{(item.price * item.quantity).toFixed(2)} MRU</span>
                </div>
              ))}
            </ListGroup.Item>
          </ListGroup>
        </Col>
        <Col md={5}>
          <Card>
            <Card.Body>
              <Card.Title>ملخص الطلب</Card.Title>
              <div className="d-flex justify-content-between"><span>المنتجات:</span><span>{order.itemsPrice.toFixed(2)} MRU</span></div>
              <div className="d-flex justify-content-between"><span>الشحن:</span><span>{order.shippingPrice.toFixed(2)} MRU</span></div>
              <div className="d-flex justify-content-between"><span>الضريبة:</span><span>{order.taxPrice.toFixed(2)} MRU</span></div>
              <hr />
              <div className="d-flex justify-content-between fw-bold"><span>الإجمالي:</span><span>{order.totalPrice.toFixed(2)} MRU</span></div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default OrderDetail;