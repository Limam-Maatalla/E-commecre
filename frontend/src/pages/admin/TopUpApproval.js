import React, { useState, useEffect } from "react";
import { Container, Table, Button, Badge, Alert, Spinner, Modal, Image } from "react-bootstrap";
import api from "../../api/axios";

const TopUpApproval = () => {
  const [topUps, setTopUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const fetchTopUps = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/topups");
      setTopUps(data.topUps || []);
    } catch (err) {
      setError(err.response?.data?.message || "فشل في جلب طلبات الشحن");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopUps();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    const confirmMsg =
      status === "approved"
        ? "هل أنت متأكد من قبول الطلب وإضافة المبلغ إلى محفظة العميل؟"
        : "هل أنت متأكد من رفض طلب الشحن هذا؟";

    if (!window.confirm(confirmMsg)) return;

    try {
      setActionLoading(id);
      setError("");
      setSuccess("");

      await api.put(`/topups/${id}`, { status });

      setSuccess(
        status === "approved"
          ? "تم قبول الطلب وإضافة الرصيد إلى محفظة العميل بنجاح ✅"
          : "تم رفض طلب الشحن ❌"
      );

      // تحديث القائمة محلياً بعد التعديل
      setTopUps((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status } : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء تحديث حالة الطلب");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <Container fluid className="py-4" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>مراجعة طلبات شحن المحفظة (MRU)</h3>
        <Button variant="outline-primary" size="sm" onClick={fetchTopUps}>
          🔄 تحديث القائمة
        </Button>
      </div>

      {error && <Alert variant="danger" onClose={() => setError("")} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess("")} dismissible>{success}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : topUps.length === 0 ? (
        <Alert variant="info">لا توجد طلبات شحن مسجلة حتى الآن.</Alert>
      ) : (
        <Table striped bordered hover responsive className="align-middle text-center shadow-sm bg-white">
          <thead className="table-dark">
            <tr>
              <th>العميل</th>
              <th>المبلغ</th>
              <th>التطبيق البنكي / الرقم</th>
              <th>رقم العملية (ID)</th>
              <th>الإيصال</th>
              <th>التاريخ</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {topUps.map((item) => (
              <tr key={item._id}>
                <td>
                  <div className="fw-bold">{item.user?.name || "مستخدم محذوف"}</div>
                  <small className="text-muted">{item.user?.email}</small>
                </td>
                <td className="fw-bold text-success fs-6">{item.amount} MRU</td>
                <td>{item.paymentMethod}</td>
                <td>
                  <code>{item.transactionId || "غير متوفر"}</code>
                </td>
                <td>
                  {item.receiptImage ? (
                    <Button
                      variant="outline-info"
                      size="sm"
                      onClick={() => setSelectedReceipt(item.receiptImage)}
                    >
                      عرض الإيصال 🖼️
                    </Button>
                  ) : (
                    <span className="text-muted small">لا يوجد</span>
                  )}
                </td>
                <td>{new Date(item.createdAt).toLocaleString("ar-MR")}</td>
                <td>
                  {item.status === "approved" && <Badge bg="success">مقبول</Badge>}
                  {item.status === "pending" && <Badge bg="warning" text="dark">قيد المراجعة</Badge>}
                  {item.status === "rejected" && <Badge bg="danger">مرفوض</Badge>}
                </td>
                <td>
                  {item.status === "pending" ? (
                    <div className="d-flex justify-content-center gap-2">
                      <Button
                        variant="success"
                        size="sm"
                        disabled={actionLoading === item._id}
                        onClick={() => handleStatusUpdate(item._id, "approved")}
                      >
                        {actionLoading === item._id ? "..." : "قبول ✓"}
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={actionLoading === item._id}
                        onClick={() => handleStatusUpdate(item._id, "rejected")}
                      >
                        {actionLoading === item._id ? "..." : "رفض ✕"}
                      </Button>
                    </div>
                  ) : (
                    <span className="text-muted small">تمت المراجعة</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* نافذة معاينة صورة الإيصال */}
      <Modal
        show={!!selectedReceipt}
        onHide={() => setSelectedReceipt(null)}
        centered
        size="lg"
        dir="rtl"
      >
        <Modal.Header closeButton>
          <Modal.Title>معاينة إيصال التحويل</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center bg-light">
          {selectedReceipt && (
            <Image
              src={selectedReceipt}
              alt="إيصال الدفع"
              fluid
              rounded
              style={{ maxHeight: "75vh" }}
            />
          )}
        </Modal.Body>
        <Modal.Footer>
          {selectedReceipt && (
            <a
              href={selectedReceipt}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-primary"
            >
              فتح الصورة في نافذة جديدة
            </a>
          )}
          <Button variant="secondary" onClick={() => setSelectedReceipt(null)}>
            إغلاق
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default TopUpApproval;