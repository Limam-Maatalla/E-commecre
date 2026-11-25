const jwt = require("jsonwebtoken");
const User = require("../models/User");
const PendingUser = require("../models/PendingUser");
const Notification = require("../models/Notification");
const sendEmail = require("../utils/sendEmail");
const validateRealEmail = require("../utils/validateRealEmail");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// @desc    1. طلب إنشاء حساب جديد (فحص البريد الحقيقي + إرسال OTP دون إنشاء الحساب بعد)
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password, role, storeInfo } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "جميع الحقول الأساسية مطلوبة" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
    }

    // التحقق من أن البريد حقيقي ومفتوح وليس مزوراً أو مؤقتاً
    const emailCheck = await validateRealEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ message: emailCheck.reason });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // التأكد من عدم وجود حساب مسجل مسبقاً بهذا البريد
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ message: "البريد الإلكتروني مستخدم بالفعل" });
    }

    const userRole = role === "merchant" ? "merchant" : "customer";
    let formattedStoreInfo = undefined;
    if (userRole === "merchant") {
      if (!storeInfo || !storeInfo.storeName) {
        return res.status(400).json({ message: "اسم المتجر مطلوب لحسابات التجار" });
      }
      formattedStoreInfo = {
        storeName: storeInfo.storeName,
        storeDescription: storeInfo.storeDescription || "",
        isApproved: false,
      };
    }

    const otp = generateOTP();

    // حذف أي طلب تسجيل معلق سابق لنفس البريد
    await PendingUser.deleteOne({ email: normalizedEmail });

    // محاولة إرسال البريد أولاً للتأكد من أن البريد يستقبل الرسائل فعلياً
    try {
      await sendEmail({
        email: normalizedEmail,
        subject: "رمز تفعيل حسابك الجديد (OTP)",
        html: `
          <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>مرحباً ${name}،</h2>
            <p>لإتمام إنشاء حسابك وتأكيد أن بريدك الإلكتروني نشط، يرجى إدخال رمز التحقق التالي:</p>
            <h1 style="color: #0d6efd; letter-spacing: 5px;">${otp}</h1>
            <p>هذا الرمز صالح لمدة 10 دقائق فقط.</p>
          </div>
        `,
      });
    } catch (mailError) {
      console.error("Email dispatch failed:", mailError);
      return res.status(400).json({
        message: "تعذر إرسال رمز التحقق إلى هذا البريد الإلكتروني. تأكد من كتابة بريد صحيح ونشط.",
      });
    }

    // حفظ البيانات مؤقتاً في PendingUser لمدة 10 دقائق لحين إدخال الكود
    await PendingUser.create({
      name,
      email: normalizedEmail,
      password,
      role: userRole,
      storeInfo: formattedStoreInfo,
      otpCode: otp,
    });

    res.status(200).json({
      requiresOTP: true,
      email: normalizedEmail,
      message: "تم إرسال رمز التحقق إلى بريدك الإلكتروني، يرجى إدخاله لإتمام إنشاء الحساب",
    });
  } catch (error) {
    console.error("Error in register:", error);
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

// @desc    2. تسجيل الدخول مباشرة دون OTP
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "بريد إلكتروني أو كلمة مرور غير صحيحة" });
    }

    if (user.isActive === false) {
      return res.status(403).json({ message: "حسابك محظور، يرجى التواصل مع الإدارة" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      storeInfo: user.storeInfo,
      walletBalance: user.walletBalance,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

// @desc    3. التحقق من رمز OTP لإنشاء الحساب الجديد من قائمة الانتظار
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    const pendingUser = await PendingUser.findOne({
      email: normalizedEmail,
      otpCode: otp,
    });

    if (!pendingUser) {
      return res.status(400).json({ message: "رمز التحقق غير صحيح أو منتهي الصلاحية" });
    }

    // إنشاء الحساب الرسمي الآن بعد إثبات صحة البريد
    const newUser = await User.create({
      name: pendingUser.name,
      email: pendingUser.email,
      password: pendingUser.password,
      role: pendingUser.role,
      storeInfo: pendingUser.storeInfo,
      isVerified: true,
    });

    // حذف السجل المؤقت
    await PendingUser.deleteOne({ _id: pendingUser._id });

    // إرسال إشعار للمدراء إذا كان الحساب الجديد تاجراً
    if (newUser.role === "merchant") {
      const admins = await User.find({ role: "admin" });
      const adminNotifications = admins.map((admin) => ({
        recipient: admin._id,
        title: "طلب تسجيل تاجر جديد (معلق)",
        message: `قام التاجر "${newUser.name}" بإنشاء متجر "${newUser.storeInfo.storeName}" وحسابه بانتظار التفعيل.`,
        type: "NEW_MERCHANT",
        relatedId: newUser._id,
      }));
      if (adminNotifications.length > 0) {
        await Notification.insertMany(adminNotifications);
      }
    }

    return res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      storeInfo: newUser.storeInfo,
      walletBalance: newUser.walletBalance,
      token: generateToken(newUser._id),
      message: "تم التحقق من البريد الإلكتروني وإنشاء الحساب بنجاح",
    });
  } catch (error) {
    console.error("Error in verifyOTP:", error);
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

// @desc    4. طلب رمز استعادة كلمة المرور (Forgot Password)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({ message: "لا يوجد حساب مسجل بهذا البريد الإلكتروني" });
    }

    const resetCode = generateOTP();
    user.resetPasswordCode = resetCode;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    await sendEmail({
      email: user.email,
      subject: "رمز استعادة كلمة المرور",
      html: `
        <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>مرحباً ${user.name}،</h2>
          <p>لقد طلبت إعادة تعيين كلمة المرور. استخدم الرمز التالي لإكمال العملية:</p>
          <h1 style="color: #dc3545; letter-spacing: 5px;">${resetCode}</h1>
          <p>الرمز صالح لمدة 10 دقائق.</p>
        </div>
      `,
    });

    res.json({ message: "تم إرسال رمز استعادة كلمة المرور إلى بريدك الإلكتروني" });
  } catch (error) {
    res.status(500).json({ message: "فشل إرسال البريد الإلكتروني", error: error.message });
  }
};

// @desc    5. تعيين كلمة مرور جديدة (Reset Password)
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل" });
    }

    const user = await User.findOne({
      email: normalizedEmail,
      resetPasswordCode: code,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "الرمز غير صحيح أو منتهي الصلاحية" });
    }

    user.password = newPassword;
    user.resetPasswordCode = undefined;
    user.resetPasswordExpires = undefined;
    user.isVerified = true;
    await user.save();

    res.json({ message: "تم تغيير كلمة المرور بنجاح، يمكنك تسجيل الدخول الآن" });
  } catch (error) {
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

// @desc    الحصول على الملف الشخصي للمستخدم الحالي
const getMe = async (req, res) => {
  res.json(req.user);
};

// @desc    تحديث الملف الشخصي
const updateMe = async (req, res) => {
  try {
    const { name, phone, address, password, storeInfo } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = { ...user.address, ...address };
    if (password) user.password = password;

    if (user.role === "merchant" && storeInfo) {
      user.storeInfo.storeName = storeInfo.storeName || user.storeInfo.storeName;
      user.storeInfo.storeDescription = storeInfo.storeDescription || user.storeInfo.storeDescription;
    }

    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      storeInfo: updatedUser.storeInfo,
    });
  } catch (error) {
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

// @desc    الموافقة على حساب التاجر وتنشيطه
const approveMerchant = async (req, res) => {
  try {
    const merchant = await User.findById(req.params.id);
    if (!merchant || merchant.role !== "merchant") {
      return res.status(404).json({ message: "التاجر غير موجود" });
    }
    merchant.storeInfo.isApproved = true;
    await merchant.save();

    await Notification.create({
      recipient: merchant._id,
      title: "تم تفعيل حساب متجرك!",
      message: `مبارك! وافقت الإدارة على متجرك "${merchant.storeInfo.storeName}" وتم تنشيط حسابك.`,
      type: "MERCHANT_APPROVED",
      relatedId: merchant._id,
    });

    res.json({ message: "تم تفعيل حساب التاجر بنجاح", merchant });
  } catch (error) {
    res.status(500).json({ message: "خطأ في الخادم", error: error.message });
  }
};

// @desc    إضافة حساب مدير جديد للمراقبة والموافقة (للمدير فقط)
// @route   POST /api/auth/admin/create-admin
// @access  Private/Admin
const createAdminUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ message: "الاسم والبريد الإلكتروني وكلمة المرور مطلوبة" });
    }

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(400).json({ message: "البريد الإلكتروني مستخدم بالفعل" });
    }

    const newAdmin = await User.create({
      name,
      email: normalizedEmail,
      password,
      phone,
      role: "admin",
      isVerified: true,
      isActive: true,
    });

    const otherAdmins = await User.find({ role: "admin", _id: { $ne: newAdmin._id } });
    if (otherAdmins.length > 0) {
      await Notification.insertMany(
        otherAdmins.map((adm) => ({
          recipient: adm._id,
          title: "إضافة حساب مدير جديد للمراقبة",
          message: `قام المدير "${req.user.name}" بإضافة المدير "${newAdmin.name}" (${newAdmin.email}) لمراقبة المنصة والموافقة على النشاطات.`,
          type: "ADMIN_CREATED",
          relatedId: newAdmin._id,
        }))
      );
    }

    res.status(201).json({
      message: "تم إنشاء حساب المدير بنجاح",
      admin: {
        _id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role,
        isActive: newAdmin.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "خطأ في إنشاء حساب المدير", error: error.message });
  }
};

// @desc    تفعيل أو حظر حساب مستخدم/تاجر/مدير (للمدير فقط)
// @route   PATCH /api/auth/admin/users/:id/status
// @access  Private/Admin
const toggleUserActiveStatus = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: "المستخدم غير موجود" });
    }

    if (targetUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "لا يمكنك حظر حسابك الحالي" });
    }

    targetUser.isActive = req.body.isActive !== undefined ? req.body.isActive : !targetUser.isActive;
    await targetUser.save();

    const admins = await User.find({ role: "admin" });
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((adm) => ({
          recipient: adm._id,
          title: targetUser.isActive ? "تفعيل حساب مستخدم" : "حظر حساب مستخدم",
          message: `قام المدير "${req.user.name}" بـ ${
            targetUser.isActive ? "تفعيل" : "حظر"
          } الحساب "${targetUser.name}" (${targetUser.email}).`,
          type: "USER_STATUS_CHANGED",
          relatedId: targetUser._id,
        }))
      );
    }

    res.json({
      message: targetUser.isActive ? "تم تفعيل الحساب بنجاح" : "تم حظر الحساب بنجاح",
      user: targetUser,
    });
  } catch (error) {
    res.status(500).json({ message: "خطأ في تحديث حالة الحساب", error: error.message });
  }
};

module.exports = {
  register,
  login,
  verifyOTP,
  forgotPassword,
  resetPassword,
  getMe,
  updateMe,
  approveMerchant,
  createAdminUser,
  toggleUserActiveStatus,
};

