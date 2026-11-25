const jwt = require("jsonwebtoken");
const User = require("../models/User");
// const asyncHandler = require('express-async-handler');
// 1. التحقق من وجود توكن صالح وتسجيل الدخول
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select("-password");
      if (!req.user) {
        return res.status(401).json({ message: "المستخدم غير موجود" });
      }

      // التحقق من أن الحساب غير محظور من قِبل المدير
      if (req.user.isActive === false) {
        return res.status(403).json({ message: "حسابك محظور، يرجى التواصل مع الإدارة" });
      }

      return next();
    } catch (error) {
      return res.status(401).json({ message: "غير مصرح، التوكن غير صالح" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "غير مصرح، لا يوجد توكن" });
  }
}

// 2. التحقق من صلاحيات المدير (Admin فقط)
const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({ message: "الوصول مرفوض، صلاحيات المسؤول مطلوبة" });
};

// 3. التحقق من صلاحيات التاجر (Merchant مع التحقق من موافقة الإدارة)
const merchant = (req, res, next) => {
  if (req.user && req.user.role === "merchant") {
    if (!req.user.storeInfo || !req.user.storeInfo.isApproved) {
      return res.status(403).json({ 
        message: "حساب التاجر الخاص بك لم يتم الموافقة عليه من قِبل الإدارة بعد" 
      });
    }
    return next();
  }
  return res.status(403).json({ message: "الوصول مرفوض، صلاحيات التاجر مطلوبة" });
};

// 4. وسيط ديناميكي مرن لأي عدد من الأدوار (مثلاً: السماح للـ Admin والـ Merchant معاً)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `دور المستخدم (${req.user ? req.user.role : 'guest'}) غير مصرح له بالوصول لهذا المسار` 
      });
    }
    next();
  };
};

module.exports = { protect, admin, merchant, authorize };
// [cite: 4]






