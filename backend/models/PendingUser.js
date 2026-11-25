const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const pendingUserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["customer", "merchant"], default: "customer" },
  storeInfo: {
    storeName: String,
    storeDescription: String,
    isApproved: { type: Boolean, default: false },
  },
  otpCode: { type: String, required: true },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 600, // يُحذف تلقائياً من قاعدة البيانات بعد 10 دقائق (600 ثانية) إذا لم يتم تفعيله
  },
});

pendingUserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

module.exports = mongoose.model("PendingUser", pendingUserSchema);