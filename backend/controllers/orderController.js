const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const Notification = require("../models/notification");
const ApiError = require("../utils/apiError");

// 1. إنشاء طلب جديد (يدعم الدفع عبر المحفظة، الدفع عند الاستلام، أو البطاقة)
exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return next(new ApiError("سلة التسوق فارغة، يرجى إضافة منتجات أولاً", 400));
    }

    // التحقق من توفر المنتجات وحساب السعر الفعلي من قاعدة البيانات لضمان الأمان
    let itemsPrice = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return next(new ApiError(`المنتج غير موجود: ${item.product}`, 404));
      }
      if (product.stock < item.quantity) {
        return next(
          new ApiError(`الكمية المطلوبة من المنتج "${product.name}" غير متوفرة حالياً`, 400)
        );
      }

      itemsPrice += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images && product.images.length > 0 ? product.images[0] : "",
        price: product.price,
        quantity: item.quantity,
      });
    }

    const shippingPrice = 0; 
    const taxPrice = 0;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    // معالجة الدفع عبر المحفظة (الرصيد المشحون عبر بنكيلي أو التطبيقات المحلية)
    if (paymentMethod === "wallet") {
      const user = await User.findById(req.user._id);

      if (!user) {
        return next(new ApiError("المستخدم غير موجود", 404));
      }

      if ((user.walletBalance || 0) < totalPrice) {
        return next(
          new ApiError(
            `رصيد المحفظة غير كافٍ. رصيدك الحالي: ${user.walletBalance || 0} MRU والمطلوب: ${totalPrice} MRU`,
            400
          )
        );
      }

      // خصم قيمة الطلب من محفظة العميل بأمان
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { walletBalance: -totalPrice },
      });
    }

    // إنشاء الطلب في قاعدة البيانات
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || "wallet",
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      isPaid: paymentMethod === "wallet",
      paidAt: paymentMethod === "wallet" ? Date.now() : undefined,
    });

    // تحديث المخزون للمنتجات المشتراة
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // إرسال إشعار للمدراء بوجود طلب جديد
    const admins = await User.find({ role: "admin" });
    if (admins.length > 0) {
      const notifications = admins.map((admin) => ({
        recipient: admin._id,
        title: "طلب شراء جديد 🛒",
        message: `قام العميل ${req.user.name} بإنشاء طلب جديد بقيمة ${totalPrice} MRU (${
          paymentMethod === "wallet" ? "مدفوع عبر المحفظة" : "الدفع عند الاستلام"
        })`,
        type: "NEW_ORDER",
      }));
      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      status: "success",
      message: "تم إنشاء الطلب بنجاح",
      order,
    });
  } catch (err) {
    next(err);
  }
};

// 2. جلب طلبات المستخدم الحالي
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort("-createdAt");
    res.status(200).json({
      status: "success",
      results: orders.length,
      orders,
    });
  } catch (err) {
    next(err);
  }
};

// 3. جلب تفاصيل طلب محدد
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email");

    if (!order) {
      return next(new ApiError("الطلب غير موجود", 404));
    }

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return next(new ApiError("غير مصرح لك بعرض هذا الطلب", 403));
    }

    res.status(200).json({
      status: "success",
      order,
    });
  } catch (err) {
    next(err);
  }
};

// 4. جلب جميع الطلبات (للمدير)
exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort("-createdAt");

    res.status(200).json({
      status: "success",
      results: orders.length,
      orders,
    });
  } catch (err) {
    next(err);
  }
};

// 5. تحديث حالة الطلب (للمدير)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new ApiError("الطلب غير موجود", 404));
    }

    order.status = status;
    if (status === "delivered") {
      order.deliveredAt = Date.now();
      if (!order.isPaid) {
        order.isPaid = true;
        order.paidAt = Date.now();
      }
    }

    await order.save();

    await Notification.create({
      recipient: order.user,
      title: "تحديث حالة الطلب 📦",
      message: `تم تحديث حالة طلبك رقم #${order._id.toString().slice(-6)} إلى: ${status}`,
      type: "ORDER_STATUS_UPDATE",
    });

    res.status(200).json({
      status: "success",
      message: "تم تحديث حالة الطلب بنجاح",
      order,
    });
  } catch (err) {
    next(err);
  }
};