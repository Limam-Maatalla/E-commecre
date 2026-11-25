import React, { useState } from "react";
import { Modal, Form, Button, Alert, InputGroup } from "react-bootstrap";
import api from "../api/axios";

const PaymentAndChatModal = ({ show, handleClose, defaultAmount = 1000 }) => {
  const [amount, setAmount] = useState(defaultAmount);
  const [paymentMethod, setPaymentMethod] = useState("بنكيلي (Bankily)");
  const [senderPhone, setSenderPhone] = useState(""); // رقم الهاتف المحول منه
  const [transactionId, setTransactionId] = useState(""); // رقم العملية (ID Transaction)
  const [receiptImage, setReceiptImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // بيانات الدفع الخاصة بالمنصة في موريتانيا
  const paymentNumbers = {
    "بنكيلي (Bankily)": "22000000 (كود التاجر: 12345)",
    "السداد (Sedad)": "33000000",
    "مصرفي (Masrvi)": "44000000",
    "كليك (Click)": "22111111",
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/topups", {
        amount: Number(amount),
        paymentMethod: `${paymentMethod} - من الرقم: ${senderPhone}`,
        transactionId,
        receiptImage,
      });

      setSuccess("تم إرسال بيانات الدفع عبر بنكيلي بنجاح! ستقوم الإدارة بمراجعة الإيصال وإضافة الرصيد فوراً.");
      setTimeout(() => {
        setSuccess("");
        setTransactionId("");
        setReceiptImage("");
        handleClose();
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إرسال بيانات الدفع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" dir="rtl">
      <Modal.Header closeButton>
        <Modal.Title>شحن المحفظة عبر التطبيقات البنكية الموريتانية</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmitPayment}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          {/* صندوق تعليمات التحويل */}
          <div className="p-3 mb-3 bg-light rounded border border-primary">
            <h6 className="text-primary fw-bold">تعليمات الدفع عبر {paymentMethod}:</h6>
            <p className="mb-1 small">
              1. افتح تطبيق <strong>{paymentMethod}</strong> وحوّل المبلغ المطلوب إلى الرقم / كود التاجر التالي:
            </p>
            <div className="p-2 bg-white border rounded text-center my-2">
              <strong className="fs-5 text-dark">{paymentNumbers[paymentMethod]}</strong>
            </div>
            <p className="mb-0 text-danger small">
              ⚠️ 2. بعد إتمام التحويل، انسخ <strong>رقم العملية (ID)</strong> الظاهر في الإيصال وارفع صورة لقطة الشاشة أدناه.
            </p>
          </div>

          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>اختر التطبيق البنكي</Form.Label>
                <Form.Select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="بنكيلي (Bankily)">بنكيلي (Bankily)</option>
                  <option value="السداد (Sedad)">السداد (Sedad)</option>
                  <option value="مصرفي (Masrvi)">مصرفي (Masrvi)</option>
                  <option value="كليك (Click)">كليك (Click)</option>
                </Form.Select>
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>المبلغ المحوّل (MRU)</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="number"
                    min="50"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                  <InputGroup.Text>أوقية (MRU)</InputGroup.Text>
                </InputGroup>
              </Form.Group>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>رقم الهاتف الذي تم التحويل منه</Form.Label>
                <Form.Control
                  type="tel"
                  placeholder="مثال: 22334455"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  required
                />
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>رقم العملية (Transaction ID)</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="أدخل رقم المعاملة من إيصال بنكيلي..."
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  required
                />
              </Form.Group>
            </div>
          </div>

          <Form.Group className="mb-3">
            <Form.Label>رابط صورة إيصال التحويل (لقطة شاشة)</Form.Label>
            <Form.Control
              type="url"
              placeholder="الصق رابط صورة الإيصال هنا..."
              value={receiptImage}
              onChange={(e) => setReceiptImage(e.target.value)}
              required
            />
          </Form.Group>

          {/* التواصل المباشر مع الإدارة عبر واتساب */}
          <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
            <span className="text-muted small">تحتاج مساعدة في التحويل؟</span>
            <a
              href="https://wa.me/22222000000"
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-success btn-sm"
            >
              💬 تواصل مع الإدارة عبر واتساب
            </a>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            إلغاء
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? "جاري الإرسال..." : "تأكيد الدفع وإرسال الإيصال"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default PaymentAndChatModal;