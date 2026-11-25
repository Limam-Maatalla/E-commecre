const Notification = require("../models/Notification");

const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id }).sort("-createdAt").limit(30);
    const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
    res.json({ notifications, unreadCount });
  } catch (error) {
    res.status(500).json({ message: "خطأ في جلب الإشعارات" });
  }
};

const markAsRead = async (req, res) => {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { isRead: true });
    res.json({ message: "تم التحديث" });
  } catch (error) {
    res.status(500).json({ message: "خطأ في الخادم" });
  }
};

module.exports = { getMyNotifications, markAsRead };