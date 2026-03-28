const express = require("express");
const router  = express.Router();
const {
  postEvent, getEvents, getMyEvents, getEvent,
  updateEvent, deleteEvent, rsvpEvent, getEventAttendees,
} = require("../controllers/eventController");
const { protect } = require("../middleware/authMiddleware");
const upload    = require("../middleware/upload");

router.get("/",                  getEvents);
router.get("/my",                protect, getMyEvents);
router.get("/:id",               getEvent);
router.post("/",                 protect, upload.array("images", 5), postEvent);
router.put("/:id",               protect, upload.array("images", 5), updateEvent);
router.delete("/:id",            protect, deleteEvent);
router.post("/:id/rsvp",         protect, rsvpEvent);
router.get("/:id/attendees",     protect, getEventAttendees);

module.exports = router;