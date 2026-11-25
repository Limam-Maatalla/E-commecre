const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/authController");
const { protect, admin } = require("../middleware/auth");
const User = require("../models/User");

// المسارات العامة
router.post("/register", register);
router.post("/login", login);
router.post("/verify-otp", verifyOTP);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// مسارات المستخدم المسجل
router.get("/me", protect, getMe);
router.put("/me", protect, updateMe);

// مسارات المدير لإدارة المستخدمين وإضافة مديرين واعتماد التجار
router.get("/admin/users", protect, admin, async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});
router.post("/admin/create-admin", protect, admin, createAdminUser);
router.patch("/admin/users/:id/status", protect, admin, toggleUserActiveStatus);
router.patch("/admin/merchants/:id/approve", protect, admin, approveMerchant);

module.exports = router;