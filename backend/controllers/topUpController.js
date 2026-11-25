const TopUpRequest = require("../models/TopUpModel");
const Notification = require("../models/Notification");
const User = require("../models/User");
const ApiError = require("../utils/apiError");

// 1. إنشاء طلب شحن جديد
exports.createTopUpRequest = async (req, res, next) => {
  try {
    const { amount, paymentMethod, transactionId, receiptImage } = req.body;

    const topUp = await TopUpRequest.create({
      user: req.user._id,
      amount,
      paymentMethod,
      transactionId,
      receiptImage,
    });

    // إرسال إشعار لكل المدراء
    const admins = await User.find({ role: "admin" });
    const notifications = admins.map((admin) => ({
      recipient: admin._id,
      title: "طلب شحن جديد 💰",
      message: `قام المستخدم ${req.user.name} بطلب شحن بمبلغ ${amount} عبر ${paymentMethod}`,
      type: "NEW_TOPUP",
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      status: "success",
      message: "تم إرسال إيصال الدفع بنجاح وهو بانتظار مراجعة الإدارة",
      topUp,
    });
  } catch (err) {
    next(err);
  }
};


// 2. جلب كل طلبات الشحن (للمدير)
exports.getAllTopUps = async (req, res, next) => {
  try {
    const topUps = await TopUpRequest.find()
      .populate("user", "name email")
      .sort("-createdAt");

    res.status(200).json({ status: "success", results: topUps.length, topUps });
  } catch (err) {
    next(err);
  }
};

// 4. جلب طلبات الشحن الخاصة بالمستخدم الحالي
exports.getMyTopUps = async (req, res, next) => {
  try {
    const topUps = await TopUpRequest.find({ user: req.user._id }).sort("-createdAt");

    res.status(200).json({
      status: "success",
      results: topUps.length,
      topUps,
    });
  } catch (err) {
    next(err);
  }
};

// 3. تحديث حالة طلب الشحن وإضافة الرصيد للمحفظة (الكود الذي سأل عنه)
exports.updateTopUpStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' أو 'rejected'
    const topUp = await TopUpRequest.findById(req.params.id);

    if (!topUp) {
      return next(new ApiError("طلب الشحن غير موجود", 404));
    }

    // منع تكرار إضافة الرصيد إذا كان الطلب مقبولاً بالفعل
    if (topUp.status === "approved") {
      return next(new ApiError("تم اعتماد هذا الطلب وإضافة الرصيد مسبقاً", 400));
    }

    topUp.status = status;
    await topUp.save();

    // إذا وافق المدير على الدفع، يتم إضافة المبلغ إلى محفظة المستخدم
    if (status === "approved") {
      await User.findByIdAndUpdate(topUp.user, {
        $inc: { walletBalance: topUp.amount }, // زيادة الرصيد بمقدار الشحن
      });
    }

    // إرسال إشعار للمستخدم بنتيجة المراجعة
    await Notification.create({
      recipient: topUp.user,
      title: status === "approved" ? "تم شحن رصيدك بنجاح ✅" : "تم رفض طلب الشحن ❌",
      message:
        status === "approved"
          ? `تمت إضافة ${topUp.amount} $ إلى رصيد محفظتك بنجاح.`
          : `نأسف، تم رفض طلب الشحن الخاص بك بمبلغ ${topUp.amount} $.`,
      type: "TOPUP_STATUS_UPDATE",
    });

    res.status(200).json({
      status: "success",
      message: "تم تحديث حالة الطلب وتحديث رصيد المحفظة بنجاح",
      topUp,
    });
  } catch (err) {
    next(err);
  }
};