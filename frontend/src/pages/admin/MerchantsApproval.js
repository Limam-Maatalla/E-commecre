import React, { useState, useEffect } from "react";
import { Container, Table, Button, Alert, Spinner } from "react-bootstrap";
import api from "../../api/axios";

const MerchantsApproval = () => {
  const [merchants, setMerchants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchPendingMerchants = async () => {
    try {
      const { data } = await api.get("/auth/admin/users");
      const pending = data.filter(
        (u) => u.role === "merchant" && u.storeInfo && !u.storeInfo.isApproved
      );
      setMerchants(pending);
    } catch (err) {
      setError("فشل في جلب قائمة التجار المعلقين");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingMerchants();
  }, []);

  const handleApproveMerchant = async (merchantId) => {
    try {
      setError("");
      setSuccess("");
      await api.patch(`/auth/admin/merchants/${merchantId}/approve`);
      setSuccess("تم تفعيل حساب التاجر بنجاح وإرسال الإشعار له!");
      fetchPendingMerchants();
    } catch (err) {
      setError(err.response?.data?.message || "فشل في تفعيل حساب التاجر");
    }
  };

  return (
    <Container className="py-4">
      <h3 className="mb-4">حسابات التجار بانتظار الموافقة</h3>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : merchants.length === 0 ? (
        <Alert variant="info">لا توجد حسابات تجار جديدة بانتظار الموافقة حالياً.</Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>اسم التاجر</th>
              <th>البريد الإلكتروني</th>
              <th>اسم المتجر</th>
              <th>وصف المتجر</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {merchants.map((m) => (
              <tr key={m._id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>{m.storeInfo?.storeName}</td>
                <td>{m.storeInfo?.storeDescription || "لا يوجد وصف"}</td>
                <td>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleApproveMerchant(m._id)}
                  >
                    تفعيل الحساب ✓
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default MerchantsApproval;