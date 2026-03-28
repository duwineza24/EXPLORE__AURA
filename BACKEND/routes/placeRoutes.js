const express = require("express");
const router  = express.Router();
const {
  postPlace, getPlaces, getMyPlaces, getPlace, updatePlace, deletePlace,
  savePlace, unsavePlace, getMySavedPlaces, getPlaceSavers,
  addReview, deleteReview, replyToReview,
} = require("../controllers/placeController");
const { protect } = require("../middleware/authMiddleware");
const upload    = require("../middleware/upload");

router.get("/",                  getPlaces);
router.get("/my",                protect, getMyPlaces);
router.get("/saved",             protect, getMySavedPlaces);
router.get("/:id",               getPlace);
router.post("/",                 protect, upload.array("images", 5), postPlace);
router.put("/:id",               protect, upload.array("images", 5), updatePlace);
router.delete("/:id",            protect, deletePlace);
router.post("/:id/save",         protect, savePlace);
router.delete("/:id/unsave",     protect, unsavePlace);
router.get("/:id/savers",        protect, getPlaceSavers);
router.post("/:id/review",       protect, addReview);
router.delete("/:id/review",     protect, deleteReview);
router.post("/:id/review/reply", protect, replyToReview);

module.exports = router;