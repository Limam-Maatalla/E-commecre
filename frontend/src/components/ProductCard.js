import React from "react";
import { Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  return (
    <Card className="product-card h-100 shadow-sm">
      <Link to={`/products/${product._id}`}>
        <Card.Img variant="top" src={product.images?.[0] || "https://via.placeholder.com/400"} />
      </Link>
      <Card.Body className="d-flex flex-column">
        <Card.Title as={Link} to={`/products/${product._id}`} className="text-decoration-none text-dark">
          {product.name}
        </Card.Title>
        <div className="mb-2">
          {product.discountPrice ? (
            <>
              <span className="price-tag">{product.discountPrice} $</span>{" "}
              <span className="old-price">{product.price} $</span>
            </>
          ) : (
            <span className="price-tag">{product.price} $</span>
          )}
        </div>
        <Button
          variant="primary"
          className="mt-auto"
          disabled={product.stock === 0}
          onClick={() => addToCart(product)}
        >
          {product.stock === 0 ? "غير متوفر" : "أضف إلى السلة"}
        </Button>
      </Card.Body>
    </Card>
  );
};

export default ProductCard;
