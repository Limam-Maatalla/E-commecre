import React, { useState, useEffect } from "react";
import { Container, Table, Button, Alert, Spinner, Badge, Form } from "react-bootstrap";
import api from "../../api/axios";

const ProductsApproval = () => {
  const [products, setProducts] = useState([]);
  const [searchCode, setSearchCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchPendingProducts = async () => {
    try {
      const { data } = await api.get("/products?all=true");
      const pending = data.products.filter((p) => p.isApproved === false);
      setProducts(pending);
    } catch (err) {
      setError("فشل في جلب المنتجات المعلقة");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingProducts();
  }, []);

  const handleApproveProduct = async (productId) => {
    try {
      setError("");
      setSuccess("");
      await api.patch(`/products/${productId}/approve`, { isApproved: true });
      setSuccess("تم اعتماد ونشر المنتج بنجاح وإرسال إشعار للتاجر!");
      fetchPendingProducts();
    } catch (err) {
      setError(err.response?.data?.message || "فشل في الموافقة على المنتج");
    }
  };

  const getMerchantBadgeCode = (p) => {
    if (p.merchantCode) return p.merchantCode;
    const idStr = p.merchant?._id || p.merchant || "";
    return idStr ? `MRC-${idStr.toString().slice(-6).toUpperCase()}` : "MRC-UNKNOWN";
  };

  const filteredProducts = products.filter((p) => {
    if (!searchCode.trim()) return true;
    const q = searchCode.trim().toLowerCase();
    const code = getMerchantBadgeCode(p).toLowerCase();
    const store = (p.merchantSnapshot?.storeName || p.merchant?.storeInfo?.storeName || "").toLowerCase();
    const mName = (p.merchantSnapshot?.merchantName || p.merchant?.name || "").toLowerCase();
    return code.includes(q) || store.includes(q) || mName.includes(q);
  });

  return (
    <Container className="py-4" dir="rtl">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <h3 className="mb-0">المنتجات الجديدة بانتظار الموافقة والنشر</h3>
        <Form.Control
          type="text"
          style={{ maxWidth: "280px" }}
          placeholder="ابحث بكود التاجر أو اسم المتجر..."
          value={searchCode}
          onChange={(e) => setSearchCode(e.target.value)}
        />
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <Alert variant="info">لا توجد منتجات جديدة بانتظار المراجعة حالياً.</Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>الصورة</th>
              <th>المنتج</th>
              <th>تمييز التاجر</th>
              <th>السعر</th>
              <th>المخزون</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((p) => {
              const mCode = getMerchantBadgeCode(p);
              const storeName =
                p.merchantSnapshot?.storeName || p.merchant?.storeInfo?.storeName || "متجر غير محدد";
              const merchantName =
                p.merchantSnapshot?.merchantName || p.merchant?.name || "تاجر";
              const merchantEmail =
                p.merchantSnapshot?.merchantEmail || p.merchant?.email || "";

              return (
                <tr key={p._id}>
                  <td>
                    <img
                      src={p.images?.[0] || "https://via.placeholder.com/50"}
                      alt={p.name}
                      style={{ width: "50px", height: "50px", objectFit: "cover" }}
                    />
                  </td>
                  <td>
                    <div className="fw-bold">{p.name}</div>
                    {p.sku && <small className="text-muted">SKU: {p.sku}</small>}
                  </td>
                  <td>
                    <Badge bg="dark" className="mb-1">
                      {mCode}
                    </Badge>
                    <div className="fw-semibold">{storeName}</div>
                    <small className="text-muted d-block">
                      {merchantName} {merchantEmail ? `(${merchantEmail})` : ""}
                    </small>
                  </td>
                  <td>{p.price}</td>
                  <td>{p.stock}</td>
                  <td>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleApproveProduct(p._id)}
                    >
                      موافقة ونشر ✓
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default ProductsApproval;