const express = require("express");
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  approveProduct,
  addReview,
} = require("../controllers/productController");
const { protect, authorize, admin } = require("../middleware/auth");
const { handleImageUpload } = require("../middleware/upload");

// المسارات العامة
router.get("/", getProducts);
router.get("/:id", getProductById);

// مسارات تتطلب صلاحية تاجر أو مسؤول مع دعم رفع ملفات الصور عبر multer
router.post("/", protect, authorize("merchant", "admin"), handleImageUpload, createProduct);
router.put("/:id", protect, authorize("merchant", "admin"), handleImageUpload, updateProduct);
router.delete("/:id", protect, authorize("merchant", "admin"), deleteProduct);

// مسار خاص بالمدير للموافقة على منتجات التجار
router.patch("/:id/approve", protect, admin, approveProduct);

// التقييم للزبائن
router.post("/:id/reviews", protect, authorize("customer"), addReview);

module.exports = router;