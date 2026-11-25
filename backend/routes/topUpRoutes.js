const express = require("express");
const router = express.Router();
const {
  createTopUpRequest,
  getAllTopUps,
  getMyTopUps,
  updateTopUpStatus,
} = require("../controllers/topUpController");
const { protect } = require("../middleware/auth");
const { admin } = require("../middleware/admin");

// مسارات العميل (المستخدم المسجل دخوله)
router.post("/", protect, createTopUpRequest);
router.get("/my-requests", protect, getMyTopUps);

// مسارات المدير (Admin)
router.get("/", protect, admin, getAllTopUps);
router.put("/:id", protect, admin, updateTopUpStatus);

module.exports = router;