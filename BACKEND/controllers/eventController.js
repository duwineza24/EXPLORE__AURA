const Event = require("../models/Event");
const fs    = require("fs");
const path  = require("path");

// Helper: extract image paths from uploaded files
const getImagePaths = (files) =>
  files ? files.map((f) => "/uploads/" + f.filename) : [];

// Helper: delete old images from disk
const deleteImages = (images = []) => {
  images.forEach((imgPath) => {
    const full = path.join(__dirname, "..", imgPath);
    if (fs.existsSync(full)) fs.unlinkSync(full);
  });
};

// POST EVENT
const postEvent = async (req, res) => {
  try {
   const { title, description, location, date, cost, category, isPaid, ticketPrice, paymentInfo } = req.body;
    const images = getImagePaths(req.files);

    const event = await Event.create({
      title, description, location, date, cost, category,
      images,
      createdBy: req.user._id,
      isPaid: isPaid || false,
      ticketPrice: ticketPrice || 0,
      paymentInfo: paymentInfo || "",
    });

    res.status(201).json({ message: "Event created successfully", event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL EVENTS
const getEvents = async (req, res) => {
  try {
    const events = await Event.find().populate("createdBy", "name email");
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY EVENTS
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user._id })
      .populate("createdBy", "name email");
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE EVENT
const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("createdBy", "name email");
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE EVENT
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update this event" });

    const { title, description, location, date, cost, category, removeImages } = req.body;

    event.title       = title       ?? event.title;
    event.description = description ?? event.description;
    event.location    = location    ?? event.location;
    event.date        = date        ?? event.date;
    event.cost        = cost        ?? event.cost;
    event.category    = category    ?? event.category;
   event.isPaid      = isPaid !== undefined ? (isPaid === "true" || isPaid === true) : event.isPaid;
event.ticketPrice = ticketPrice ?? event.ticketPrice;
event.paymentInfo = paymentInfo ?? event.paymentInfo;

    // Remove specific old images if requested
    if (removeImages) {
      const toRemove = Array.isArray(removeImages) ? removeImages : [removeImages];
      deleteImages(toRemove);
      event.images = event.images.filter((img) => !toRemove.includes(img));
    }

    // Add new uploaded images
    if (req.files && req.files.length > 0) {
      event.images = [...(event.images || []), ...getImagePaths(req.files)];
    }

    await event.save();
    res.json({ message: "Event updated successfully", event });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE EVENT
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to delete this event" });

    // Delete images from disk
    deleteImages(event.images);

    await event.deleteOne();
    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// RSVP EVENT
const rsvpEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const alreadyRsvped = event.attendees.some(
      (a) => a.user.toString() === req.user._id.toString()
    );
    if (alreadyRsvped)
      return res.status(400).json({ message: "You have already RSVPed to this event" });

    // Generate unique ticket code
    const ticketCode = "EVT-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).substring(2, 6).toUpperCase();

    event.attendees.push({
      user:       req.user._id,
      ticketCode,
      paidStatus: event.isPaid ? "pending_payment" : "free",
      rsvpedAt:   new Date(),
    });

    await event.save();
    res.json({ message: "RSVP successful", ticketCode, isPaid: event.isPaid, ticketPrice: event.ticketPrice, paymentInfo: event.paymentInfo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET EVENT ATTENDEES
const getEventAttendees = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("attendees.user", "name email");
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to view attendees" });

    res.json({ attendees: event.attendees, count: event.attendees.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  postEvent, getEvents, getMyEvents, getEvent,
  updateEvent, deleteEvent, rsvpEvent, getEventAttendees,
};