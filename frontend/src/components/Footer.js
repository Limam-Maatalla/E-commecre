import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="footer">
    <Container>
      <Row>
        <Col md={4} className="mb-3">
          <h5 className="text-white">🛍️ متجري</h5>
          <p>منصتك المفضلة للتسوق الإلكتروني بأفضل الأسعار وأعلى جودة.</p>
        </Col>
        <Col md={4} className="mb-3">
          <h6 className="text-white">روابط سريعة</h6>
          <p className="mb-1">
            <Link to="/" className="text-reset text-decoration-none">الرئيسية</Link>
            {" | "}
            <Link to="/privacy-policy" className="text-reset text-decoration-none">سياسة الخصوصية</Link>
          </p>
        </Col>
        <Col md={4} className="mb-3">
          <h6 className="text-white">تواصل معنا</h6>
          <p>limammaatalla526@gmail.com</p>
        </Col>
      </Row>
      <hr />
      <p className="text-center mb-0">© {new Date().getFullYear()} متجري. جميع الحقوق محفوظة.</p>
    </Container>
  </footer>
);

export default Footer;