const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: String,
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "اسم المنتج مطلوب"],
      trim: true,
    },
    slug: { type: String, unique: true, lowercase: true },
    description: {
      type: String,
      required: [true, "وصف المنتج مطلوب"],
    },
    price: {
      type: Number,
      required: [true, "سعر المنتج مطلوب"],
      min: 0,
    },
    discountPrice: { type: Number, min: 0 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    merchant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "المنتج يجب أن ينتمي إلى تاجر"],
    },
    // مُعرّف فريد يميز بيانات التاجر عن غيره في المنتجات والسجلات
    merchantCode: {
      type: String,
      trim: true,
      index: true,
    },
    // نسخة تعريفية ثابتة لبيانات التاجر وقت إضافة المنتج
    merchantSnapshot: {
      merchantName: String,
      storeName: String,
      merchantEmail: String,
    },
    images: [{ type: String }],
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    sku: { type: String, unique: true, sparse: true },
    brand: String,
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isApproved: {
      type: Boolean,
      default: false, // المنتج يحتاج موافقة المدير ليظهر في المتجر العام
    },
  },
  { timestamps: true }
);

productSchema.pre("save", function (next) {
  if (this.isModified("name")) {
    this.slug =
      this.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-") +
      "-" +
      Date.now().toString().slice(-5);
  }
  next();
});

productSchema.index({ name: "text", description: "text", merchantCode: "text" });

module.exports = mongoose.model("Product", productSchema);