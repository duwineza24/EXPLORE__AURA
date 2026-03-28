const express = require("express");
const router  = express.Router();
const {
  postItem, getItems, getMyItems, getItem,
  updateItem, deleteItem, updateItemStatus, expressInterest, getInterestedBuyers,
} = require("../controllers/itemController");
const { protect } = require("../middleware/authMiddleware");
const upload    = require("../middleware/upload");

router.get("/",                  getItems);
router.get("/my",                protect, getMyItems);
router.get("/:id",               getItem);
router.post("/",                 protect, upload.array("images", 5), postItem);
router.put("/:id",               protect, upload.array("images", 5), updateItem);
router.delete("/:id",            protect, deleteItem);
router.patch("/:id/status",      protect, updateItemStatus);
router.post("/:id/interest",     protect, expressInterest);
router.get("/:id/buyers",        protect, getInterestedBuyers);

module.exports = router;