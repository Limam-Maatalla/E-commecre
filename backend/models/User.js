const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "الاسم مطلوب"],
      trim: true,
    },
    slug: {
      type: String,
      lowercase: true,
    },
    email: {
      type: String,
      required: [true, "البريد الإلكتروني مطلوب"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "بريد إلكتروني غير صالح"],
    },
    password: {
      type: String,
      required: [true, "كلمة المرور مطلوبة"],
      minlength: [6, "كلمة المرور قصيرة"],
      select: false,
    },
    role: {
      type: String,
      enum: ["customer", "merchant", "admin"],
      default: "customer",
    },
    storeInfo: {
      storeName: {
        type: String,
        required: function () {
          return this.role === "merchant";
        },
      },
      storeDescription: String,
      isApproved: {
        type: Boolean,
        default: false,
      },
    },
    walletBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    address: {
      street: String,
      city: String,
      country: String,
      postalCode: String,
    },
    phone: String,
    isActive: {
      type: Boolean,
      default: true,
    },
    // حقول التحقق لأول مرة واستعادة كلمة المرور
    isVerified: {
      type: Boolean,
      default: false,
    },
    otpCode: String,
    otpExpires: Date,
    resetPasswordCode: String,
    resetPasswordExpires: Date,
  },
  { timestamps: true }
);

// تشفير كلمة المرور قبل الحفظ (مع تجنب إعادة تشفير الهاش الجاهز)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  if (this.password.startsWith("$2a$") || this.password.startsWith("$2b$")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// مقارنة كلمة المرور المدخلة مع المشفرة
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);