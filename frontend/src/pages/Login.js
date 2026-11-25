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

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await login(email, password);
      const userRole = response?.role;

      if (userRole === "merchant") {
        navigate("/merchant/dashboard");
      } else if (userRole === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "فشل تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5 d-flex justify-content-center" dir="rtl">
      <Card style={{ maxWidth: "420px", width: "100%" }} className="shadow-sm">
        <Card.Body>
          <h3 className="mb-4 text-center">تسجيل الدخول</h3>

          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>البريد الإلكتروني</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>كلمة المرور</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <div className="text-start mb-3">
              <Link to="/forgot-password" className="small text-decoration-none">
                نسيت كلمة المرور؟
              </Link>
            </div>

            <Button type="submit" variant="primary" className="w-100" disabled={loading}>
              {loading ? "جاري الدخول..." : "دخول"}
            </Button>
          </Form>

          <p className="text-center mt-3 mb-0">
            ليس لديك حساب؟ <Link to="/register">سجّل الآن</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Login;






























// import React, { useState } from "react";
// import { Container, Form, Button, Card, Alert, InputGroup } from "react-bootstrap";
// import { Link, useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";

// const EyeIcon = ({ visible }) =>
//   visible ? (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
//       <line x1="1" y1="1" x2="23" y2="23" />
//     </svg>
//   ) : (
//     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
//       <circle cx="12" cy="12" r="3" />
//     </svg>
//   );

// const Login = () => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [otp, setOtp] = useState("");
//   const [step, setStep] = useState("login"); // 'login' أو 'otp'
//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const { login, verifyOtpCode } = useAuth();
//   const navigate = useNavigate();

//   const redirectUser = (userRole) => {
//     if (userRole === "merchant") {
//       navigate("/merchant/dashboard");
//     } else if (userRole === "admin") {
//       navigate("/admin");
//     } else {
//       navigate("/");
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setMessage("");
//     setLoading(true);
//     try {
//       const response = await login(email, password);

//       if (response?.requiresOTP) {
//         setMessage(response.message);
//         setStep("otp");
//       } else {
//         redirectUser(response?.role);
//       }
//     } catch (err) {
//       setError(err.response?.data?.message || "فشل تسجيل الدخول");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleVerifyOTP = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);
//     try {
//       const data = await verifyOtpCode(email, otp);
//       redirectUser(data.role);
//     } catch (err) {
//       setError(err.response?.data?.message || "رمز التحقق غير صحيح");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Container className="py-5 d-flex justify-content-center" dir="rtl">
//       <Card style={{ maxWidth: "420px", width: "100%" }} className="shadow-sm">
//         <Card.Body>
//           <h3 className="mb-4 text-center">
//             {step === "login" ? "تسجيل الدخول" : "تأكيد رمز التحقق (OTP)"}
//           </h3>

//           {error && <Alert variant="danger">{error}</Alert>}
//           {message && <Alert variant="info">{message}</Alert>}

//           {step === "login" ? (
//             <Form onSubmit={handleSubmit}>
//               <Form.Group className="mb-3">
//                 <Form.Label>البريد الإلكتروني</Form.Label>
//                 <Form.Control
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   required
//                 />
//               </Form.Group>

//               <Form.Group className="mb-2">
//                 <Form.Label>كلمة المرور</Form.Label>
//                 <InputGroup>
//                   <Form.Control
//                     type={showPassword ? "text" : "password"}
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     required
//                   />
//                   <Button
//                     variant="outline-secondary"
//                     type="button"
//                     className="d-flex align-items-center justify-content-center"
//                     onClick={() => setShowPassword(!showPassword)}
//                     aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
//                   >
//                     <EyeIcon visible={showPassword} />
//                   </Button>
//                 </InputGroup>
//               </Form.Group>

//               <div className="text-start mb-3">
//                 <Link to="/forgot-password" className="small text-decoration-none">
//                   نسيت كلمة المرور؟
//                 </Link>
//               </div>

//               <Button type="submit" variant="primary" className="w-100" disabled={loading}>
//                 {loading ? "جاري الدخول..." : "دخول"}
//               </Button>
//             </Form>
//           ) : (
//             <Form onSubmit={handleVerifyOTP}>
//               <Form.Group className="mb-3">
//                 <Form.Label>أدخل الرمز المرسل إلى {email}</Form.Label>
//                 <Form.Control
//                   type="text"
//                   maxLength="6"
//                   placeholder="123456"
//                   className="text-center fs-4"
//                   value={otp}
//                   onChange={(e) => setOtp(e.target.value)}
//                   required
//                 />
//               </Form.Group>

//               <Button type="submit" variant="success" className="w-100" disabled={loading}>
//                 {loading ? "جاري التحقق..." : "تأكيد الرمز والدخول"}
//               </Button>
//             </Form>
//           )}

//           <p className="text-center mt-3 mb-0">
//             ليس لديك حساب؟ <Link to="/register">سجّل الآن</Link>
//           </p>
//         </Card.Body>
//       </Card>
//     </Container>
//   );
// };

// export default Login;