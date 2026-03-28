const express = require("express");
const router  = express.Router();
const {
  postJob, getJobs, getMyJobs, getJob, updateJob, deleteJob,
  applyForJob, getMyApplications, getJobApplications, updateApplicationStatus,
} = require("../controllers/jobController");
const { protect } = require("../middleware/authMiddleware");
const upload    = require("../middleware/upload");

router.get("/",                                   getJobs);
router.get("/my",                protect,         getMyJobs);
router.get("/applications/my",   protect,         getMyApplications);
router.get("/:id",                                getJob);
router.post("/",                 protect,         upload.array("images", 5), postJob);
router.put("/:id",               protect,         upload.array("images", 5), updateJob);
router.delete("/:id",            protect,         deleteJob);
router.post("/:id/apply",        protect,         applyForJob);
router.get("/:id/applications",  protect,         getJobApplications);
router.patch("/:id/applications/:applicantId", protect, updateApplicationStatus);

module.exports = router;