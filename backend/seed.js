require("dotenv").config();

const connectDB = require("./config/db");
// const mongoose = require("mongoose");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");

const seed = async () => {
  // await mongoose.connect("mongodb://limammaatalla526_db_user:4KfOoTBW7Dwk03go@ac-kzoswt0-shard-00-00.lvaodkh.mongodb.net:27017,ac-kzoswt0-shard-00-01.lvaodkh.mongodb.net:27017,ac-kzoswt0-shard-00-02.lvaodkh.mongodb.net:27017/?ssl=true&replicaSet=atlas-8z814l-shard-0&authSource=admin&compressors=zlib")
  await connectDB()

  await User.deleteMany();
  await Category.deleteMany();
  await Product.deleteMany();

  const admin = await User.create({
    name: "مدير المنصة",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
  });

  const categories = await Category.insertMany([
    { name: "إلكترونيات", slug: "electronic", description: "أجهزة وإلكترونيات متنوعة" },
    { name: "ملابس", slug: 'clothing', description: "ملابس رجالية ونسائية" },
    { name: "منزل ومطبخ", slug: 'home',  description: "أدوات منزلية ومطبخية" },
  ]);

  await Product.insertMany([
    {
      name: "سماعات لاسلكية",
      slug: "lasicy",
      description: "سماعات بلوتوث عالية الجودة مع خاصية إلغاء الضوضاء",
      price: 49.99,
      discountPrice: 39.99,
      category: categories[0]._id,
      images: ["https://via.placeholder.com/400x400?text=Headphones"],
      stock: 50,
      brand: "SoundX",
      isFeatured: true,
    },
    {
      name: "قميص قطني",
      slug: "shemis",
      description: "قميص قطني مريح بألوان متعددة",
      price: 19.99,
      category: categories[1]._id,
      images: ["https://via.placeholder.com/400x400?text=Shirt"],
      stock: 100,
      brand: "StyleWear",
    },
    {
      name: "خلاط كهربائي",
      slug: "electric",
      description: "خلاط كهربائي متعدد السرعات لتحضير العصائر",
      price: 34.99,
      category: categories[2]._id,
      images: ["https://via.placeholder.com/400x400?text=Blender"],
      stock: 30,
      brand: "HomePro",
      isFeatured: true,
    },
  ]);

  console.log("تم إنشاء البيانات التجريبية بنجاح");
  console.log(`   بريد المسؤول: admin@example.com | كلمة المرور: admin123`);
  process.exit();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
