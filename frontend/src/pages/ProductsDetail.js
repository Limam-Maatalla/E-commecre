import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Container, Row, Col, Button, Form, Spinner, Alert, ListGroup, Badge } from "react-bootstrap";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  const loadProduct = useCallback(() => {
    setLoading(true);
    api.get(`/products/${id}`).then((res) => setProduct(res.data)).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { loadProduct(); }, [loadProduct]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/products/${id}/reviews`, { rating, comment });
      setReviewMsg("تمت إضافة تقييمك بنجاح");
      setComment("");
      loadProduct();
    } catch (err) {
      setReviewMsg(err.response?.data?.message || "حدث خطأ");
    }
  };

  if (loading) return <div className="text-center py-5"><Spinner animation="border" /></div>;
  if (!product) return <Alert variant="danger">المنتج غير موجود</Alert>;

  return (
    <Container className="py-4">
      <Row>
        <Col md={5}>
          <img src={product.images?.[0] || "https://via.placeholder.com/500"} alt={product.name} className="img-fluid rounded shadow-sm" />
        </Col>
        <Col md={7}>
          <h2>{product.name}</h2>
          <p className="text-muted">{product.category?.name}</p>
          <div className="mb-3">
            {product.discountPrice ? (
              <>
                <span className="price-tag fs-3">{product.discountPrice} $</span>{" "}
                <span className="old-price fs-5">{product.price} $</span>
              </>
            ) : (
              <span className="price-tag fs-3">{product.price} $</span>
            )}
          </div>
          <p>{product.description}</p>
          <p>
            الحالة:{" "}
            {product.stock > 0 ? (
              <Badge bg="success">متوفر ({product.stock})</Badge>
            ) : (
              <Badge bg="danger">غير متوفر</Badge>
            )}
          </p>

          {product.stock > 0 && (
            <Row className="align-items-center g-2 mb-3" style={{ maxWidth: "300px" }}>
              <Col xs="auto">
                <Form.Select value={qty} onChange={(e) => setQty(Number(e.target.value))}>
                  {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col xs="auto">
                <Button variant="primary" onClick={() => addToCart(product, qty)}>أضف إلى السلة</Button>
              </Col>
            </Row>
          )}
        </Col>
      </Row>

      <hr className="my-4" />

      <Row>
        <Col md={6}>
          <h4>التقييمات ({product.numReviews})</h4>
          {product.reviews.length === 0 && <p>لا توجد تقييمات بعد.</p>}
          <ListGroup variant="flush">
            {product.reviews.map((r, idx) => (
              <ListGroup.Item key={idx}>
                <strong>{r.name}</strong> — {"⭐".repeat(r.rating)}
                <p className="mb-0">{r.comment}</p>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Col>
        <Col md={6}>
          <h4>أضف تقييمك</h4>
          {!user ? (
            <Alert variant="warning">
              يجب <Alert.Link onClick={() => navigate("/login")}>تسجيل الدخول</Alert.Link> لإضافة تقييم.
            </Alert>
          ) : (
            <Form onSubmit={submitReview}>
              {reviewMsg && <Alert variant="info">{reviewMsg}</Alert>}
              <Form.Group className="mb-2">
                <Form.Label>التقييم</Form.Label>
                <Form.Select value={rating} onChange={(e) => setRating(e.target.value)}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} نجوم</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>تعليقك</Form.Label>
                <Form.Control as="textarea" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} required />
              </Form.Group>
              <Button type="submit" variant="primary">إرسال التقييم</Button>
            </Form>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default ProductDetail;
