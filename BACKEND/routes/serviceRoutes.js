const express = require("express");
const router  = express.Router();
const {
  postService, getServices, getMyServices, getService, updateService, deleteService,
  requestService, getMyRequests, getServiceRequests, updateRequestStatus,
} = require("../controllers/serviceController");
const { protect } = require("../middleware/authMiddleware");
const upload    = require("../middleware/upload");

router.get("/",                                  getServices);
router.get("/my",                protect,        getMyServices);
router.get("/requests/my",       protect,        getMyRequests);
router.get("/:id",                               getService);
router.post("/",                 protect,        upload.array("images", 5), postService);
router.put("/:id",               protect,        upload.array("images", 5), updateService);
router.delete("/:id",            protect,        deleteService);
router.post("/:id/request",      protect,        requestService);
router.get("/:id/requests",      protect,        getServiceRequests);
router.patch("/:id/requests/:requesterId", protect, updateRequestStatus);

module.exports = router;