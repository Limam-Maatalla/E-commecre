import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Alert } from "react-bootstrap";
import api from "../../api/axios";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const emptyForm = {
  name: "",
  description: "",
  price: "",
  discountPrice: "",
  category: "",
  stock: "",
  brand: "",
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [show, setShow] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFiles, setImageFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [error, setError] = useState("");

  const loadData = () => {
    api.get("/products?limit=100").then((res) => setProducts(res.data.products || []));
    api.get("/categories").then((res) => setCategories(res.data || []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setImageFiles([]);
    setExistingImages([]);
    setError("");
    setShow(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice || "",
      category: p.category?._id || p.category || "",
      stock: p.stock,
      brand: p.brand || "",
    });
    setImageFiles([]);
    setExistingImages(Array.isArray(p.images) ? p.images : []);
    setError("");
    setShow(true);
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
    setImageFiles(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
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

      if (imageFiles.length > 0) {
        imageFiles.forEach((file) => {
          formData.append("images", file);
        });
      } else if (editingId && existingImages.length > 0) {
        formData.append("existingImages", JSON.stringify(existingImages));
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, formData);
      } else {
        await api.post("/products", formData);
      }
      setShow(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    await api.delete(`/products/${id}`);
    loadData();
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>إدارة المنتجات</h3>
        <Button onClick={openCreate}>+ إضافة منتج</Button>
      </div>
      <Table responsive bordered hover>
        <thead>
          <tr>
            <th>الصورة</th>
            <th>الاسم</th>
            <th>الفئة</th>
            <th>السعر</th>
            <th>المخزون</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id}>
              <td>
                {p.images?.[0] ? (
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    style={{ width: "44px", height: "44px", objectFit: "cover", borderRadius: "6px" }}
                  />
                ) : (
                  <span className="text-muted">—</span>
                )}
              </td>
              <td>{p.name}</td>
              <td>{p.category?.name}</td>
              <td>{p.price} MRU</td>
              <td>{p.stock}</td>
              <td>
                <Button size="sm" variant="outline-primary" className="me-2" onClick={() => openEdit(p)}>
                  تعديل
                </Button>
                <Button size="sm" variant="outline-danger" onClick={() => handleDelete(p._id)}>
                  حذف
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={show} onHide={() => setShow(false)} size="lg" dir="rtl">
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? "تعديل منتج" : "إضافة منتج جديد"}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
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
            <Form.Group className="mb-3">
              <Form.Label>الفئة</Form.Label>
              <Form.Select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              >
                <option value="">
                  {categories.length === 0 ? "لا توجد فئات متاحة حالياً" : "اختر فئة المنتج"}
                </option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                يتم اختيار الفئة من القائمة المعتمدة المتاحة فقط.
              </Form.Text>
            </Form.Group>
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
            <Form.Group className="mb-2">
              <Form.Label>سعر الخصم (اختياري)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>المخزون</Form.Label>
              <Form.Control
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>العلامة التجارية</Form.Label>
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
              {editingId && existingImages.length > 0 && imageFiles.length === 0 && (
                <Form.Text className="text-muted d-block mt-1">
                  سيتم الاحتفاظ بالصور الحالية ({existingImages.length}) ما لم ترفع صوراً جديدة.
                </Form.Text>
              )}
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShow(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary">
              حفظ
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default AdminProducts;