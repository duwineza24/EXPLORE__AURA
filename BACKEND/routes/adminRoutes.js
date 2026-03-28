const express = require("express");
const router = express.Router();
const admin = require("../middleware/adminMiddleware");
const { getPendingListings, verifyListing, getUsers } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");

// GET all pending listings
router.get("/listings", protect, admin, getPendingListings);

// VERIFY a listing
router.put("/verify", protect, admin, verifyListing);

// GET all users
router.get("/users", protect, admin, getUsers);

module.exports = router;