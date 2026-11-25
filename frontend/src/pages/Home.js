import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Container, Row, Col, Spinner, Form, Pagination, Alert } from "react-bootstrap";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

const Home = () => {
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get("keyword") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    const params = { page, keyword, category };
    api
      .get("/products", { params })
      .then((res) => {
        setProducts(res.data.products);
        setPages(res.data.pages);
        // console.log(res.data.pages)
      })
      .catch(() => setError("تعذر تحميل المنتجات، تأكد من تشغيل الخادم"))
      .finally(() => setLoading(false));
  }, [page, keyword, category]);

  return (
    <Container className="py-4">
      <Row className="mb-4 align-items-center">
        <Col>
          <h2>{keyword ? `نتائج البحث عن: ${keyword}` : "أحدث المنتجات"}</h2>
        </Col>
        <Col xs="auto">
          <Form.Select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
            <option value="">كل الفئات</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
      ) : products.length === 0 ? (
        <Alert variant="info">لا توجد منتجات مطابقة.</Alert>
      ) : (
        <>
          <Row xs={1} sm={2} md={3} lg={4} className="g-4">
            {products.map((p) => (
              <Col key={p._id}>
                <ProductCard product={p} />
              </Col>
            ))}
          </Row>

          {pages > 1 && (
            <Pagination className="justify-content-center mt-4">
              {Array.from({ length: pages }, (_, i) => (
                <Pagination.Item key={i + 1} active={i + 1 === page} onClick={() => setPage(i + 1)}>
                  {i + 1}
                </Pagination.Item>
              ))}
            </Pagination>
          )}
        </>
      )}
    </Container>
  );
};

export default Home;
