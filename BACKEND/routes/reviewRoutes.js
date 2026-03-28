const express = require("express");
const router = express.Router();
const { postReview, getReviews } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

// POST review (protected)
router.post("/", protect, postReview);

// GET reviews for a target
router.get("/", getReviews);

module.exports = router;