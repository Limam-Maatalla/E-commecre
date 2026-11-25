#  منصة التجارة الإلكترونية متعددة الأدوار (MERN Stack)

منصة تجارة إلكترونية متكاملة تدعم عدة أدوار (الزبون، التاجر، المسؤول/الإدارة) مع نظام محفظة وشحن رصيد، وإشعارات داخلية، وموافقة إدارية على التجار والمنتجات وطلبات الشحن، ورفع مباشر لصور المنتجات إلى التخزين السحابي عبر **Cloudinary**:

- **الواجهة الأمامية (Frontend):** React + React Router + Bootstrap 5 (`react-bootstrap`) + `react-icons` + Axios
- **الواجهة الخلفية (Backend):** Node.js + Express + `multer` + `cloudinary` + `helmet` + `cors` + `express-rate-limit`
- **قاعدة البيانات:** MongoDB (Mongoose)
- **المصادقة والتحقق:** JWT + `bcrypt` + التحقق عبر رمز OTP بالبريد الإلكتروني
- **المحفظة والدفع:** رصيد محفظة داخلي وطلبات شحن الرصيد مع إرفاق الإيصال والدفع عبر المحفظة أو طرق الدفع المتاحة في المنصة

##  هيكل المشروع

```text
ecommerce-platform/
├── backend/                  # Express API + MongoDB + Cloudinary
│   ├── config/               # إعدادات قاعدة البيانات + إعداد Cloudinary (cloudinary.js)
│   ├── models/               # User, Product, Category, Order, Notification (وطلبات الشحن)
│   ├── controllers/          # authController, productController, notificationController, ...
│   ├── routes/               # authRoutes, productRoutes, notificationRoutes, ...
│   ├── middleware/           # المصادقة والصلاحيات + upload.js (multer)
│   └── server.js             # إعدادات الأمان و CORS و Rate Limiting وتشغيل الخادم
└── frontend/                 # تطبيق React
    └── src/
        ├── api/              # إعداد axios مع إرفاق التوكن ودعم FormData
        ├── context/          # AuthContext و CartContext
        ├── components/       # Navbar و PaymentAndChatModal وغيرها
        └── pages/            # صفحات المتجر والمحفظة ولوحة التاجر ولوحة الإدارة (admin)





