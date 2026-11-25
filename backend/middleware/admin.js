// يجب استخدامه بعد middleware "protect"
// const admin = (req, res, next) => {
//   if (req.user && req.user.role === "admin") {
//     return next();
//   }
//   return res.status(403).json({ message: "الوصول مرفوض، صلاحيات المسؤول مطلوبة" });
// };

// module.exports = { admin };


// وسيط للتحقق من صلاحيات المسؤول (Admin فقط) - بناءً على ملفك الحالي
const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({ message: "الوصول مرفوض، صلاحيات المسؤول مطلوبة" });
};

// وسيط للتحقق من صلاحيات التاجر (Merchant فقط) مع التأكد من موافقة الإدارة عليه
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

// وسيط مرن لأكثر من دور (مثلاً: السماح للـ Admin والـ Merchant معا)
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

module.exports = { admin, merchant, authorize };
// [cite: 3]