const multer = require("multer");

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("يُسمح برفع الصور فقط بصيغة JPG أو PNG أو WEBP"), false);
  }
};

const uploadProductImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 5,
  },
}).array("images", 5);

const handleImageUpload = (req, res, next) => {
  uploadProductImages(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "حجم الصورة يتجاوز الحد المسموح (5MB)" });
      }
      if (err.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({ message: "الحد الأقصى لعدد الصور هو 5 صور" });
      }
      return res.status(400).json({ message: `خطأ في رفع الملف: ${err.message}` });
    }

    return res.status(400).json({ message: err.message || "ملف الصورة غير صالح" });
  });
};

module.exports = { handleImageUpload };