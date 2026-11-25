import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Form, Button, Table, Badge, Alert } from "react-bootstrap";
import api from "../../api/axios";

const AdminsAndUsers = () => {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = async () => {
    try {
      const { data } = await api.get("/auth/admin/users");
      setUsers(data);
    } catch (err) {
      setError("تعذر جلب قائمة المستخدمين");
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/admin/create-admin", {
        name,
        email,
        password,
        phone,
      });
      setMessage(data.message);
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "فشل إنشاء حساب المدير");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (u) => {
    setMessage("");
    setError("");
    try {
      const { data } = await api.patch(`/auth/admin/users/${u._id}/status`, {
        isActive: !u.isActive,
      });
      setMessage(data.message);
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "فشل تحديث حالة الحساب");
    }
  };

  const roleBadge = (role) => {
    if (role === "admin") return <Badge bg="danger">مدير (مراقبة وموافقة)</Badge>;
    if (role === "merchant") return <Badge bg="warning" text="dark">تاجر</Badge>;
    return <Badge bg="secondary">زبون</Badge>;
  };

  return (
    <Container fluid dir="rtl">
      <h3 className="mb-4">إدارة المديرين وحسابات المنصة</h3>

      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm">
            <Card.Header className="fw-bold">إضافة مدير جديد للمراقبة</Card.Header>
            <Card.Body>
              <Form onSubmit={handleCreateAdmin}>
                <Form.Group className="mb-3">
                  <Form.Label>الاسم الكامل</Form.Label>
                  <Form.Control value={name} onChange={(e) => setName(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>البريد الإلكتروني</Form.Label>
                  <Form.Control
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>رقم الهاتف (اختياري)</Form.Label>
                  <Form.Control value={phone} onChange={(e) => setPhone(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>كلمة المرور</Form.Label>
                  <Form.Control
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Form.Group>
                <Button type="submit" variant="primary" className="w-100" disabled={submitting}>
                  {submitting ? "جاري الإضافة..." : "إنشاء حساب مدير"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header className="fw-bold">جميع الحسابات ({users.length})</Card.Header>
            <Card.Body className="p-0">
              <Table striped bordered hover responsive className="mb-0">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>البريد</th>
                    <th>الدور</th>
                    <th>الحالة</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{roleBadge(u.role)}</td>
                      <td>
                        {u.isActive !== false ? (
                          <Badge bg="success">نشط</Badge>
                        ) : (
                          <Badge bg="dark">محظور</Badge>
                        )}
                      </td>
                      <td>
                        <Button
                          size="sm"
                          variant={u.isActive !== false ? "outline-danger" : "outline-success"}
                          onClick={() => handleToggleStatus(u)}
                        >
                          {u.isActive !== false ? "حظر" : "تفعيل"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminsAndUsers;