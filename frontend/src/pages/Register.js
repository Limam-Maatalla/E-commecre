import React, { useState } from "react";
import { Container, Form, Button, Card, Alert, InputGroup } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const EyeIcon = ({ visible }) =>
  visible ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [role, setRole] = useState("customer");
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");

  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("register"); // 'register' أو 'otp'
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, verifyOtpCode } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }

    if (role === "merchant" && !storeName.trim()) {
      setError("اسم المتجر مطلوب لحسابات التجار");
      return;
    }

    setLoading(true);
    try {
      const userData = {
        name,
        email,
        password,
        role,
        storeInfo: role === "merchant" ? { storeName, storeDescription } : undefined,
      };

      const response = await register(userData);

      if (response?.requiresOTP) {
        setMessage(response.message);
        setStep("otp");
      } else {
        navigate(role === "merchant" ? "/merchant/dashboard" : "/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "فشل إنشاء الحساب");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await verifyOtpCode(email, otp);
      if (data.role === "merchant") {
        navigate("/merchant/dashboard");
      } else if (data.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "رمز التحقق غير صحيح");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5 d-flex justify-content-center" dir="rtl">
      <Card style={{ maxWidth: "420px", width: "100%" }} className="shadow-sm">
        <Card.Body>
          <h3 className="mb-4 text-center">
            {step === "register" ? "إنشاء حساب جديد" : "تفعيل الحساب (OTP)"}
          </h3>

          {error && <Alert variant="danger">{error}</Alert>}
          {message && <Alert variant="info">{message}</Alert>}

          {step === "register" ? (
            <Form onSubmit={handleSubmit}>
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
                <Form.Label>نوع الحساب</Form.Label>
                <Form.Select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="customer">زبون (شراء منتجات)</option>
                  <option value="merchant">تاجر (بيع منتجات وعرض متجر)</option>
                </Form.Select>
              </Form.Group>

              {role === "merchant" && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>اسم المتجر</Form.Label>
                    <Form.Control
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      required
                      placeholder="أدخل اسم متجرك الفريد"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>وصف المتجر (اختياري)</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={storeDescription}
                      onChange={(e) => setStoreDescription(e.target.value)}
                      placeholder="نبذة مختصرة عن المتجر والمنتجات..."
                    />
                  </Form.Group>
                </>
              )}

              <Form.Group className="mb-3">
                <Form.Label>كلمة المرور</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                  <Button
                    variant="outline-secondary"
                    type="button"
                    className="d-flex align-items-center justify-content-center"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  >
                    <EyeIcon visible={showPassword} />
                  </Button>
                </InputGroup>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>تأكيد كلمة المرور</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <Button
                    variant="outline-secondary"
                    type="button"
                    className="d-flex align-items-center justify-content-center"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </Button>
                </InputGroup>
              </Form.Group>

              <Button type="submit" variant="primary" className="w-100" disabled={loading}>
                {loading ? "جاري الإنشاء..." : "إنشاء حساب"}
              </Button>
            </Form>
          ) : (
            <Form onSubmit={handleVerifyOTP}>
              <Form.Group className="mb-3">
                <Form.Label>أدخل رمز التفعيل المرسل إلى {email}</Form.Label>
                <Form.Control
                  type="text"
                  maxLength="6"
                  placeholder="123456"
                  className="text-center fs-4"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </Form.Group>

              <Button type="submit" variant="success" className="w-100" disabled={loading}>
                {loading ? "جاري التفعيل..." : "تفعيل الحساب"}
              </Button>
            </Form>
          )}

          <p className="text-center mt-3 mb-0">
            لديك حساب بالفعل؟ <Link to="/login">سجّل الدخول</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Register;