import React, { useState, useEffect, useCallback } from "react";
import { Container, Table, Button, Alert, Spinner, Badge, Card, Form } from "react-bootstrap";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PaymentAndChatModal from "../components/PaymentAndChatModal";

const WalletPage = () => {
  const { user, refreshUser } = useAuth();
  const [topUps, setTopUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [amountInput, setAmountInput] = useState(50);

  const fetchMyTopUps = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/topups/my-requests");
      setTopUps(data.topUps || []);
    } catch (err) {
      setError("فشل في جلب سجل معاملات الشحن");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyTopUps();
    refreshUser();
  }, [fetchMyTopUps, refreshUser]);

  const handleOpenTopUp = () => {
    const numericAmount = Number(amountInput);
    if (!numericAmount || numericAmount <= 0) {
      setError("يرجى إدخال مبلغ شحن صحيح أكبر من صفر.");
      return;
    }
    setError("");
    setShowPaymentModal(true);
  };

  return (
    <Container className="py-4" dir="rtl">
      <h3 className="mb-4">محفظتي والرصيد</h3>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="shadow-sm mb-4 border-success">
        <Card.Body className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h5 className="text-muted mb-1">رصيد المحفظة الحالي</h5>
            <h2 className="text-success fw-bold mb-0">{user?.walletBalance || 0} MRU</h2>
          </div>
          <div className="d-flex align-items-center gap-2">
            <Form.Control
              type="number"
              min="1"
              step="0.01"
              style={{ width: "140px" }}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              aria-label="مبلغ الشحن"
            />
            <Button variant="success" size="lg" onClick={handleOpenTopUp}>
              + شحن رصيد جديد
            </Button>
          </div>
        </Card.Body>
      </Card>

      <h5 className="mb-3">سجل طلبات الشحن</h5>
      {loading ? (
        <div className="text-center py-4">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : topUps.length === 0 ? (
        <Alert variant="info">لا توجد طلبات شحن سابقة حتى الآن.</Alert>
      ) : (
        <Table striped bordered hover responsive className="align-middle">
          <thead>
            <tr>
              <th>المبلغ</th>
              <th>طريقة الدفع</th>
              <th>رقم المعاملة</th>
              <th>التاريخ</th>
              <th>الحالة</th>
            </tr>
          </thead>
          <tbody>
            {topUps.map((item) => (
              <tr key={item._id}>
                <td className="fw-bold text-success">{item.amount} MRU</td>
                <td>{item.paymentMethod}</td>
                <td>
                  <code>{item.transactionId || "غير متوفر"}</code>
                </td>
                <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                <td>
                  {item.status === "approved" && <Badge bg="success">مقبول ومضاف للمحفظة</Badge>}
                  {item.status === "pending" && <Badge bg="warning" text="dark">قيد مراجعة الإدارة</Badge>}
                  {item.status === "rejected" && <Badge bg="danger">مرفوض</Badge>}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <PaymentAndChatModal
        show={showPaymentModal}
        handleClose={() => {
          setShowPaymentModal(false);
          fetchMyTopUps();
          refreshUser();
        }}
        amountToPay={Number(amountInput)}
      />
    </Container>
  );
};

export default WalletPage;