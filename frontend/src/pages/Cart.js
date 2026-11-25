import React from "react";
import { Container, Table, Button, Form, Row, Col, Card, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const Cart = () => {
  const { items, updateQuantity, removeFromCart, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    navigate(user ? "/checkout" : "/login?redirect=/checkout");
  };

  if (items.length === 0) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="info">سلتك فارغة حاليًا.</Alert>
        <Button as={Link} to="/" variant="primary">تسوّق الآن</Button>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h2 className="mb-4">سلة التسوق</h2>
      <Row>
        <Col md={8}>
          <Table responsive bordered hover align="middle">
            <thead>
              <tr>
                <th>المنتج</th>
                <th>السعر</th>
                <th>الكمية</th>
                <th>الإجمالي</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.product}>
                  <td className="d-flex align-items-center gap-2">
                    <img src={item.image} alt={item.name} width={50} height={50} style={{ objectFit: "cover" }} />
                    {item.name}
                  </td>
                  <td>{item.price} $</td>
                  <td style={{ maxWidth: "90px" }}>
                    <Form.Select
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.product, Number(e.target.value))}
                    >
                      {Array.from({ length: Math.min(item.stock || 10, 10) }, (_, i) => (
                        <option key={i + 1} value={i + 1}>{i + 1}</option>
                      ))}
                    </Form.Select>
                  </td>
                  <td>{(item.price * item.quantity).toFixed(2)} $</td>
                  <td>
                    <Button variant="outline-danger" size="sm" onClick={() => removeFromCart(item.product)}>
                      حذف
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
        <Col md={4}>
          <Card>
            <Card.Body>
              <Card.Title>ملخص الطلب</Card.Title>
              <div className="d-flex justify-content-between my-3">
                <span>الإجمالي الفرعي:</span>
                <strong>{totalPrice.toFixed(2)} $</strong>
              </div>
              <Button variant="primary" className="w-100" onClick={handleCheckout}>
                إتمام الشراء
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Cart;
