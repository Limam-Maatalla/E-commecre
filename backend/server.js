require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const morgan = require("morgan");
const connectDB = require("./config/db");
const { stripeWebhook } = require("./controllers/orderController");
const ApiError = require("./utils/apiError");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const orderRoutes = require("./routes/orderRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const topUpRoutes = require("./routes/topUpRoutes");

connectDB();
// console.log("Email service configured:", Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS));

const app = express();

// حماية ترويسات HTTP
app.use(helmet());

// ضبط CORS بشكل آمن (يدعم رابطاً واحداً أو عدة روابط مفصولة بفاصلة ويزيل الشرطة المائلة النهائية)
const normalizeOrigin = (url = "") => url.trim().replace(/\/+$/, "");

const rawOrigins = process.env.CLIENT_URL
  ? [
      ...process.env.CLIENT_URL.split(","),
      "http://localhost:5173",
      "http://localhost:3000",
    ]
  : ["http://localhost:5173", "http://localhost:3000"];

const allowedOrigins = [
  ...new Set(rawOrigins.map(normalizeOrigin).filter(Boolean)),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
        return callback(null, true);
      }
      return callback(new Error("غير مسموح بالاتصال من هذا المصدر (CORS)"));
    },
    credentials: true,
  })
);

app.use(morgan("dev"));

// تحديد معدل الطلبات العام وتشديده على مسارات المصادقة و OTP
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "طلبات كثيرة جداً، يرجى المحاولة لاحقاً" },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "تم تجاوز الحد المسموح لمحاولات الدخول أو التحقق، انتظر 15 دقيقة",
  },
});

app.use("/api", generalLimiter);

// مسار Webhook الخاص بـ Stripe يحتاج raw body
if (stripeWebhook) {
  app.post(
    "/api/orders/webhook",
    express.raw({ type: "application/json" }),
    stripeWebhook
  );
}

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// ربط المسارات
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/topups", topUpRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "الخادم يعمل بنجاح" });
});

app.get("/", (req, res) => {
  res.send("API is running...");
});

// معالج الأخطاء للمسارات غير الموجودة
app.all("*", (req, res, next) => {
  next(new ApiError(`Can't find this route: ${req.originalUrl}`, 404));
});

// معالج الأخطاء العام
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: err.status || "error",
    message: err.message || "حدث خطأ في الخادم",
  });
});

const PORT = process.env.PORT || 8000;
const server = app.listen(PORT, () => {
  console.log(`App running on port ${PORT}`);
});

// التعامل مع الأخطاء غير الملتقطة خارج إكسبرس
process.on("unhandledRejection", (err) => {
  console.error(`UnhandledRejection Errors: ${err.name} | ${err.message}`);
  server.close(() => {
    console.error("Shutting down....");
    process.exit(1);
  });
});