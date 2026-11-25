const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "NEW_MERCHANT",
        "NEW_PRODUCT",
        "MERCHANT_APPROVED",
        "PRODUCT_APPROVED",
        "NEW_ORDER",
        "WALLET_TOPUP",
        "ADMIN_CREATED",
        "USER_STATUS_CHANGED",
      ],
      required: true,
    },
    relatedId: { type: mongoose.Schema.Types.ObjectId },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);