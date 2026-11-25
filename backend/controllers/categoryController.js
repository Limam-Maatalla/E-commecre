const Category = require("../models/Category");

// @desc    الحصول على كل الفئات
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  const categories = await Category.find().sort("name");
  res.json(categories);
};

// @desc    إنشاء فئة جديدة
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ message: "خطأ في إنشاء الفئة", error: error.message });
  }
};

// @desc    تحديث فئة
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) return res.status(404).json({ message: "الفئة غير موجودة" });
    res.json(category);
  } catch (error) {
    res.status(400).json({ message: "خطأ في تحديث الفئة", error: error.message });
  }
};

// @desc    حذف فئة
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: "الفئة غير موجودة" });
  res.json({ message: "تم حذف الفئة بنجاح" });
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
