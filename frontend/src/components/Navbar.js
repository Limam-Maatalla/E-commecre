import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar, Nav, Container, Form, Badge, NavDropdown } from "react-bootstrap";
import { FaShoppingCart, FaUser, FaStore, FaBell } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

const AppNavbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const [keyword, setKeyword] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    let active = true;
    api
      .get("/notifications")
      .then((res) => {
        if (active) {
          setUnreadCount(res.data?.unreadCount || 0);
        }
      })
      .catch(() => {
        if (active) setUnreadCount(0);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(keyword ? `/?keyword=${encodeURIComponent(keyword)}` : "/");
  };

  const notificationsTarget = isAdmin ? "/admin" : user?.role === "merchant" ? "/merchant/dashboard" : "/orders";

  return (
    <Navbar bg="primary" variant="dark" expand="lg" sticky="top" className="shadow-sm" dir="rtl">
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
          <FaStore size={20} aria-hidden="true" />
          <span>متجري</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Form
            className="d-flex mx-auto my-2 my-lg-0"
            style={{ maxWidth: "400px", width: "100%" }}
            onSubmit={handleSearch}
          >
            <Form.Control
              type="search"
              placeholder="ابحث عن منتج..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </Form>

          <Nav className="ms-auto align-items-lg-center gap-2">
            {user && (
              <Nav.Link
                as={Link}
                to={notificationsTarget}
                className="position-relative"
                aria-label="الإشعارات"
                title="الإشعارات"
              >
                <FaBell size={19} />
                {unreadCount > 0 && (
                  <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle">
                    {unreadCount}
                  </Badge>
                )}
              </Nav.Link>
            )}

            <Nav.Link as={Link} to="/cart" className="position-relative" aria-label="سلة المشتريات" title="السلة">
              <FaShoppingCart size={20} />
              {totalItems > 0 && (
                <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle">
                  {totalItems}
                </Badge>
              )}
            </Nav.Link>

            {user ? (
              <NavDropdown
                title={
                  <span>
                    <FaUser className="ms-1" />
                    {user.name}
                  </span>
                }
                id="user-dropdown"
                align="end"
              >
                <NavDropdown.Item as={Link} to="/orders">
                  طلباتي
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/profile">
                  الملف الشخصي
                </NavDropdown.Item>
                {user.role === "merchant" && (
                  <NavDropdown.Item as={Link} to="/merchant/dashboard">
                    لوحة تحكم التاجر
                  </NavDropdown.Item>
                )}
                {isAdmin && (
                  <>
                    <NavDropdown.Divider />
                    <NavDropdown.Item as={Link} to="/admin">
                      لوحة التحكم
                    </NavDropdown.Item>
                  </>
                )}
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={logout}>تسجيل الخروج</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <Nav.Link as={Link} to="/login">
                تسجيل الدخول
              </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;