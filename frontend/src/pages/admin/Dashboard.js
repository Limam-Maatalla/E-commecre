import React from "react";
import { Container, Row, Col, Nav } from "react-bootstrap";
import { Link, Outlet, useLocation } from "react-router-dom";

const AdminDashboard = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <Container fluid className="py-4" dir="rtl">
      <Row>
        <Col md={2}>
          <Nav className="flex-column mb-4">
            <Nav.Link
              as={Link}
              to="/admin"
              className={isActive("/admin") ? "fw-bold text-primary" : ""}
            >
              نظرة عامة ومراقبة النشاط
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/products"
              className={isActive("/admin/products") ? "fw-bold text-primary" : ""}
            >
              المنتجات
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/categories"
              className={isActive("/admin/categories") ? "fw-bold text-primary" : ""}
            >
              الفئات
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/orders"
              className={isActive("/admin/orders") ? "fw-bold text-primary" : ""}
            >
              الطلبات
            </Nav.Link>

            <hr className="my-2" />
            <Nav.Link
              as={Link}
              to="/admin/merchants-approval"
              className={isActive("/admin/merchants-approval") ? "fw-bold text-primary" : ""}
            >
              موافقة حسابات التجار
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/products-approval"
              className={isActive("/admin/products-approval") ? "fw-bold text-primary" : ""}
            >
              موافقة المنتجات الجديدة
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/topup-approval"
              className={isActive("/admin/topup-approval") ? "fw-bold text-primary" : ""}
            >
              موافقة شحن المحافظ
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/admin/users"
              className={isActive("/admin/users") ? "fw-bold text-primary" : ""}
            >
              المديرون والمستخدمون
            </Nav.Link>
          </Nav>
        </Col>
        <Col md={10}>
          <Outlet />
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;