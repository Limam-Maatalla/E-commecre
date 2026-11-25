const mongoose = require("mongoose");

const topUpSchema = new mongoose.Schema(
  {
    // المستخدم الذي قام بطلب شحن المحفظة (عميل أو تاجر)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "معرف المستخدم مطلوب"],
    },

    // المبلغ المراد شحنه (بالأوقية الجديدة MRU)
    amount: {
      type: Number,
      required: [true, "مبلغ الشحن مطلوب"],
      min: [1, "يجب أن يكون مبلغ الشحن أكبر من الصفر"],
    },

    // وسيلة الدفع المحلية المستخدمة
    paymentMethod: {
      type: String,
      enum: ["bankily", "sedad", "masrvi", "bamis_digital", "other"],
      required: [true, "وسيلة الدفع مطلوبة"],
    },

    // رقم الهاتف المرسل منه أو رقم العملية المرجعي في التطبيق البنكي
    transactionReference: {
      type: String,
      required: [true, "رقم العملية أو رقم الهاتف المحول منه مطلوب"],
      trim: true,
    },

    // رابط صورة إشعار التحويل (إيصال الدفع)
    receiptImage: {
      type: String,
      required: [true, "صورة إيصال التحويل مطلوبة"],
    },

    // حالة طلب الشحن (قيد المراجعة، مقبول، مرفوض)
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // ملاحظات الإدارة (مثلاً سبب الرفض في حال عدم تطابق الإيصال)
    adminNote: {
      type: String,
      trim: true,
      default: "",
    },

    // المدير الذي قام بمراجعة الطلب واعتماده أو رفضه
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // تاريخ المراجعة والاعتماد
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    // يضيف حقل createdAt (تاريخ إنشاء الطلب) و updatedAt تلقائياً
    timestamps: true,
  }
);

// منع خطأ OverwriteModelError عند إعادة التحميل
module.exports = mongoose.models.TopUp || mongoose.model("TopUp", topUpSchema);