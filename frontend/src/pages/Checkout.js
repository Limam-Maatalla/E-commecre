import React, { useState, useEffect } from "react";
import { Container, Form, Button, Row, Col, Card, Alert } from "react-bootstrap";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { user, refreshUser } = useAuth();
  const [address, setAddress] = useState({ street: "", city: "", country: "", postalCode: "" });
  const [paymentMethod, setPaymentMethod] = useState("wallet");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const handleChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (paymentMethod === "wallet" && (user?.walletBalance || 0) < totalPrice) {
      setError(`رصيد المحفظة غير كافٍ. رصيدك الحالي: ${user?.walletBalance || 0} MRU والمطلوب: ${totalPrice.toFixed(2)} MRU`);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.post("/orders", {
        items: items.map((i) => ({ product: i.product, quantity: i.quantity })),
        shippingAddress: address,
        paymentMethod,
      });

      if (data.checkoutUrl) {
        clearCart();
        window.location.href = data.checkoutUrl;
      } else {
        clearCart();
        window.location.href = `/orders/${data.order._id}`;
      }
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إنشاء الطلب");
    } finally {
      setLoading(false);
    }
  };

  const walletBalance = user?.walletBalance || 0;
  const isWalletInsufficient = paymentMethod === "wallet" && walletBalance < totalPrice;

  return (
    <Container className="py-4" dir="rtl">
      <h2 className="mb-4">إتمام الشراء</h2>
      <Row>
        <Col md={7}>
          <Form onSubmit={handleSubmit}>
            {error && <Alert variant="danger">{error}</Alert>}
            <h5 className="mb-3">عنوان الشحن</h5>
            <Form.Group className="mb-2">
              <Form.Label>الشارع</Form.Label>
              <Form.Control name="street" value={address.street} onChange={handleChange} required />
            </Form.Group>
            <Row>
              <Col>
                <Form.Group className="mb-2">
                  <Form.Label>المدينة</Form.Label>
                  <Form.Control name="city" value={address.city} onChange={handleChange} required />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group className="mb-2">
                  <Form.Label>الرمز البريدي</Form.Label>
                  <Form.Control name="postalCode" value={address.postalCode} onChange={handleChange} required />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>الدولة</Form.Label>
              <Form.Control name="country" value={address.country} onChange={handleChange} required />
            </Form.Group>

            <h5 className="mb-3">طريقة الدفع</h5>
            
            <Form.Check
              type="radio"
              label={`الدفع من رصيد المحفظة (المتاح: ${walletBalance} MRU)`}
              name="paymentMethod"
              checked={paymentMethod === "wallet"}
              onChange={() => setPaymentMethod("wallet")}
              className="mb-2 fw-bold text-success"
            />
            {paymentMethod === "wallet" && walletBalance < totalPrice && (
              <small className="text-danger d-block mb-2">
                ⚠️ رصيدك الحالي غير كافٍ. يرجى شحن محفظتك عبر بنكيلي أولاً.
              </small>
            )}

            <Form.Check
              type="radio"
              label="الدفع بالبطاقة (Stripe)"
              name="paymentMethod"
              checked={paymentMethod === "stripe"}
              onChange={() => setPaymentMethod("stripe")}
              className="mb-2"
            />
            
            <Form.Check
              type="radio"
              label="الدفع عند الاستلام"
              name="paymentMethod"
              checked={paymentMethod === "cash_on_delivery"}
              onChange={() => setPaymentMethod("cash_on_delivery")}
              className="mb-3"
            />

            <Button 
              type="submit" 
              variant="primary" 
              disabled={loading || isWalletInsufficient}
            >
              {loading ? "جاري المعالجة..." : "تأكيد الطلب والدفع"}
            </Button>
          </Form>
        </Col>
        
        <Col md={5}>
          <Card className="shadow-sm">
            <Card.Body>
              <Card.Title className="mb-3">ملخص الطلب</Card.Title>
              {items.map((i) => (
                <div key={i.product} className="d-flex justify-content-between mb-2">
                  <span>{i.name} × {i.quantity}</span>
                  <span>{(i.price * i.quantity).toFixed(2)} MRU</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>الإجمالي:</span>
                <span className="text-success">{totalPrice.toFixed(2)} MRU</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Checkout;