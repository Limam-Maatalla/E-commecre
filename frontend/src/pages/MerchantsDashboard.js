import React, { useState, useEffect, useCallback } from "react";
import { Container, Row, Col, Card, Button, Form, Alert, Table, Modal } from "react-bootstrap";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const MerchantDashboard = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    discountPrice: "",
    stock: "",
    category: "",
    brand: "",
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const fetchMerchantProducts = useCallback(async () => {
    try {
      const { data } = await api.get("/products");
      const myProducts = (data.products || []).filter(
        (p) => p.merchant === user?._id || p.merchant?._id === user?._id
      );
      setProducts(myProducts);
    } catch (err) {
      setError("فشل في تحميل المنتجات الخاصة بك");
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await api.get("/categories");
      setCategories(data || []);
    } catch (err) {
      console.error("فشل تحميل الفئات");
    }
  }, []);

  useEffect(() => {
    fetchMerchantProducts();
    fetchCategories();
  }, [fetchMerchantProducts, fetchCategories]);

  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imagePreviews]);

  const clearPreviews = () => {
    imagePreviews.forEach((url) => URL.revokeObjectURL(url));
    setImagePreviews([]);
    setImageFiles([]);
  };

  const handleOpenModal = () => {
    if (!user?.storeInfo?.isApproved) {
      setError("لا يمكنك إضافة منتجات حتى توافق الإدارة على حسابك كتاجر.");
      return;
    }
    setError("");
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setForm({
      name: "",
      description: "",
      price: "",
      discountPrice: "",
      stock: "",
      category: "",
      brand: "",
    });
    clearPreviews();
  };

  const handleImageChange = (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    if (selected.length > 5) {
      setError("الحد الأقصى هو 5 صور للمنتج الواحد.");
      return;
    }

    for (const file of selected) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError("يُسمح فقط بملفات الصور من نوع JPG أو PNG أو WEBP.");
        return;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        setError(`حجم الصورة "${file.name}" يتجاوز 5MB.`);
        return;
      }
    }

    setError("");
    imagePreviews.forEach((url) => URL.revokeObjectURL(url));
    setImageFiles(selected);
    setImagePreviews(selected.map((file) => URL.createObjectURL(file)));
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("price", String(Number(form.price)));
      if (form.discountPrice !== "") {
        formData.append("discountPrice", String(Number(form.discountPrice)));
      }
      formData.append("stock", String(Number(form.stock)));
      formData.append("category", form.category);
      if (form.brand) {
        formData.append("brand", form.brand);
      }

      imageFiles.forEach((file) => {
        formData.append("images", file);
      });

      await api.post("/products", formData);

      setSuccessMessage("تم إضافة المنتج بنجاح وهو بانتظار موافقة الإدارة!");
      handleCloseModal();
      fetchMerchantProducts();
    } catch (err) {
      setError(err.response?.data?.message || "فشل في إضافة المنتج");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-5" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>لوحة تحكم التاجر</h2>
          <p className="text-muted mb-0">
            مرحباً بك، {user?.name} | المتجر: <strong>{user?.storeInfo?.storeName}</strong>
          </p>
        </div>

        <Button
          variant="success"
          onClick={handleOpenModal}
          disabled={!user?.storeInfo?.isApproved}
        >
          + إضافة منتج جديد
        </Button>
      </div>

      {user?.storeInfo?.isApproved === false && (
        <Alert variant="warning" className="mb-4">
          حسابك كتاجر قيد المراجعة من قِبل الإدارة. لن تتمكن من إضافة منتجات جديدة أو ظهورها حتى يتم اعتماد حسابك.
        </Alert>
      )}

      {error && <Alert variant="danger">{error}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <Card className="shadow-sm">
        <Card.Body>
          <h5 className="mb-3">منتجات متجرك</h5>
          {loading ? (
            <p>جاري التحميل...</p>
          ) : products.length === 0 ? (
            <p className="text-muted">ليس لديك أي منتجات مضافة بعد.</p>
          ) : (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>الصورة</th>
                  <th>الاسم</th>
                  <th>السعر</th>
                  <th>المخزون</th>
                  <th>حالة الاعتماد</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod._id}>
                    <td>
                      {prod.images?.[0] ? (
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "6px" }}
                        />
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>{prod.name}</td>
                    <td>{prod.price} MRU</td>
                    <td>{prod.stock}</td>
                    <td>
                      {prod.isApproved ? (
                        <span className="text-success fw-bold">معتمد</span>
                      ) : (
                        <span className="text-warning fw-bold">بانتظار الموافقة</span>
                      )}
                    </td>
                    <td>{prod.isActive ? "نشط" : "غير نشط"}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={handleCloseModal} size="lg" dir="rtl">
        <Modal.Header closeButton>
          <Modal.Title>إضافة منتج جديد لمتجرك</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddProduct}>
          <Modal.Body>
            <Form.Group className="mb-2">
              <Form.Label>اسم المنتج</Form.Label>
              <Form.Control
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>الوصف</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label>السعر (MRU)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label>سعر الخصم (اختياري)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    value={form.discountPrice}
                    onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label>المخزون</Form.Label>
                  <Form.Control
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-2">
                  <Form.Label>الفئة</Form.Label>
                  <Form.Select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    required
                  >
                    <option value="">اختر الفئة</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-2">
              <Form.Label>العلامة التجارية (Brand)</Form.Label>
              <Form.Control
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>رفع صور المنتج (حتى 5 صور - JPG, PNG, WEBP)</Form.Label>
              <Form.Control
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
              />
              <Form.Text className="text-muted">
                الحد الأقصى لحجم الصورة الواحدة هو 5MB.
              </Form.Text>
            </Form.Group>

            {imagePreviews.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mt-2">
                {imagePreviews.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`معاينة ${idx + 1}`}
                    style={{ width: "72px", height: "72px", objectFit: "cover", borderRadius: "6px" }}
                  />
                ))}
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? "جاري الحفظ..." : "حفظ المنتج وإرساله للإدارة"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default MerchantDashboard;