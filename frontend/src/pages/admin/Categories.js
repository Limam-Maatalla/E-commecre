import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Alert } from "react-bootstrap";
import api from "../../api/axios";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [show, setShow] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");

  const loadData = () => api.get("/categories").then((res) => setCategories(res.data));

  useEffect(() => { loadData(); }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: "", description: "" });
    setError("");
    setShow(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({ name: c.name, description: c.description || "" });
    setError("");
    setShow(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
      } else {
        await api.post("/categories", form);
      }
      setShow(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه الفئة؟")) return;
    await api.delete(`/categories/${id}`);
    loadData();
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>إدارة الفئات</h3>
        <Button onClick={openCreate}>+ إضافة فئة</Button>
      </div>
      <Table responsive bordered hover>
        <thead>
          <tr><th>الاسم</th><th>الوصف</th><th></th></tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c._id}>
              <td>{c.name}</td>
              <td>{c.description}</td>
              <td>
                <Button size="sm" variant="outline-primary" className="me-2" onClick={() => openEdit(c)}>تعديل</Button>
                <Button size="sm" variant="outline-danger" onClick={() => handleDelete(c._id)}>حذف</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={show} onHide={() => setShow(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? "تعديل فئة" : "إضافة فئة"}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form.Group className="mb-2">
              <Form.Label>اسم الفئة</Form.Label>
              <Form.Control value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>الوصف</Form.Label>
              <Form.Control as="textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShow(false)}>إلغاء</Button>
            <Button type="submit" variant="primary">حفظ</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default AdminCategories;
