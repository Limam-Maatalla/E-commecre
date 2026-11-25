const Product = require("../models/Product");
const Notification = require("../models/Notification");
const User = require("../models/User");
const { uploadBufferToCloudinary } = require("../config/cloudinary");

const buildMerchantCode = (userId) => {
  return `MRC-${userId.toString().slice(-6).toUpperCase()}`;
};

const hasCloudinaryConfig = () => {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
};

const filesToDataUrls = (files = []) => {
  if (!Array.isArray(files) || files.length === 0) return [];
  return files
    .filter((file) => file && file.buffer && file.mimetype)
    .map((file) => `data:${file.mimetype};base64,${file.buffer.toString("base64")}`);
};

const uploadProductImages = async (files = []) => {
  if (!Array.isArray(files) || files.length === 0) return [];

  if (!hasCloudinaryConfig()) {
    return filesToDataUrls(files);
  }

  const uploadedResults = await Promise.all(
    files.map((file) => uploadBufferToCloudinary(file.buffer, "ecommerce-platform/products"))
  );

  return uploadedResults.map((item) => item.secure_url).filter(Boolean);
};

const parseExistingImages = (rawExistingImages) => {
  if (!rawExistingImages) return [];
  if (Array.isArray(rawExistingImages)) return rawExistingImages.filter(Boolean);
  if (typeof rawExistingImages === "string") {
    try {
      const parsed = JSON.parse(rawExistingImages);
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      return rawExistingImages
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
};

const normalizeNumericFields = (body = {}) => {
  const cleaned = { ...body };

  if (cleaned.price !== undefined && cleaned.price !== "") {
    cleaned.price = Number(cleaned.price);
  }
  if (cleaned.discountPrice === "" || cleaned.discountPrice === undefined || cleaned.discountPrice === null) {
    delete cleaned.discountPrice;
  } else {
    cleaned.discountPrice = Number(cleaned.discountPrice);
  }
  if (cleaned.stock !== undefined && cleaned.stock !== "") {
    cleaned.stock = Number(cleaned.stock);
  }

  return cleaned;
};

// @desc    الحصول على المنتجات
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const pageSize = Number(req.query.limit) || 12;
    const page = Number(req.query.page) || 1;

    const filter = { isActive: true };
    if (req.query.all !== "true") {
      filter.isApproved = true;
    }
    if (req.query.keyword) {
      filter.$text = { $search: req.query.keyword };
    }
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.merchant) {
      filter.merchant = req.query.merchant;
    }
    if (req.query.merchantCode) {
      filter.merchantCode = req.query.merchantCode.trim().toUpperCase();
    }
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
    }

    const count = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate("category", "name slug")
      .populate("merchant", "name email storeInfo")
      .sort(req.query.sort || "-createdAt")
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      products,
      page,
      pages: Math.ceil(count / pageSize),
      total: count,
    });
  } catch (error) {
    console.error("Error in getProducts:", error);
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

// @desc    الحصول على منتج واحد
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate("category", "name slug")
    .populate("merchant", "name email storeInfo");
  if (!product) return res.status(404).json({ message: "المنتج غير موجود" });
  res.json(product);
};

// @desc    إنشاء منتج جديد مع تمييز بيانات التاجر ورفع الصور إلى Cloudinary
// @route   POST /api/products
// @access  Private (Merchant/Admin)
const createProduct = async (req, res) => {
  try {
    const merchantCode = buildMerchantCode(req.user._id);
    const storeName = req.user.storeInfo?.storeName || "متجر بدون اسم";
    const cleanedBody = normalizeNumericFields(req.body);
    const uploadedImages = await uploadProductImages(req.files);

    const productData = {
      ...cleanedBody,
      images: uploadedImages,
      merchant: req.user._id,
      merchantCode,
      merchantSnapshot: {
        merchantName: req.user.name,
        storeName,
        merchantEmail: req.user.email,
      },
      isApproved: req.user.role === "admin" ? true : false,
    };

    const product = await Product.create(productData);

    if (req.user.role === "merchant") {
      const admins = await User.find({ role: "admin" });
      const adminNotifications = admins.map((admin) => ({
        recipient: admin._id,
        title: "منتج جديد بانتظار الموافقة",
        message: `أضاف التاجر "${req.user.name}" [متجر: ${storeName} | كود: ${merchantCode}] منتجاً جديداً (${product.name}) وهو بانتظار التفعيل.`,
        type: "NEW_PRODUCT",
        relatedId: product._id,
      }));

      if (adminNotifications.length > 0) {
        await Notification.insertMany(adminNotifications);
      }
    }

    res.status(201).json({
      message:
        req.user.role === "merchant"
          ? "تم إضافة المنتج بنجاح وهو بانتظار موافقة الإدارة لظهوره في المتجر"
          : "تم إضافة المنتج بنجاح",
      product,
    });
  } catch (error) {
    res.status(400).json({ message: "خطأ في إنشاء المنتج", error: error.message });
  }
};

// @desc    تحديث منتج
// @route   PUT /api/products/:id
// @access  Private (Merchant/Admin)
const updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "المنتج غير موجود" });

    if (req.user.role !== "admin" && product.merchant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "غير مصرح لك بتعديل هذا المنتج" });
    }

    const safeUpdate = normalizeNumericFields(req.body);
    delete safeUpdate.merchant;
    delete safeUpdate.merchantCode;
    delete safeUpdate.merchantSnapshot;

    const uploadedImages = await uploadProductImages(req.files);
    if (uploadedImages.length > 0) {
      safeUpdate.images = uploadedImages;
    } else if (safeUpdate.existingImages !== undefined) {
      safeUpdate.images = parseExistingImages(safeUpdate.existingImages);
    }
    delete safeUpdate.existingImages;

    product = await Product.findByIdAndUpdate(req.params.id, safeUpdate, {
      new: true,
      runValidators: true,
    });
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: "خطأ في تحديث المنتج", error: error.message });
  }
};

// @desc    حذف منتج
// @route   DELETE /api/products/:id
// @access  Private (Merchant/Admin)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "المنتج غير موجود" });

    if (req.user.role !== "admin" && product.merchant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "غير مصرح لك بحذف هذا المنتج" });
    }

    await product.deleteOne();
    res.json({ message: "تم حذف المنتج بنجاح" });
  } catch (error) {
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

// @desc    موافقة أو رفض منتج التاجر (للمسؤول فقط)
// @route   PATCH /api/products/:id/approve
// @access  Private/Admin
const approveProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "المنتج غير موجود" });

    product.isApproved = req.body.isApproved !== undefined ? req.body.isApproved : true;
    await product.save();

    if (product.isApproved) {
      await Notification.create({
        recipient: product.merchant,
        title: "تم تنشيط منتجك!",
        message: `وافقت الإدارة على منتجك "${product.name}" (${product.merchantCode || ""}) وأصبح متاحاً الآن في المتجر.`,
        type: "PRODUCT_APPROVED",
        relatedId: product._id,
      });
    }

    res.json({
      message: product.isApproved ? "تمت الموافقة على نشر المنتج في المتجر" : "تم إلغاء اعتماد المنتج",
      product,
    });
  } catch (error) {
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

// @desc    إضافة تقييم للمنتج
// @route   POST /api/products/:id/reviews
// @access  Private (Customer)
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "المنتج غير موجود" });

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) {
      return res.status(400).json({ message: "لقد قمت بتقييم هذا المنتج مسبقًا" });
    }

    product.reviews.push({
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    });

    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;

    await product.save();
    res.status(201).json({ message: "تمت إضافة التقييم بنجاح" });
  } catch (error) {
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  approveProduct,
  addReview,
};