const Place = require("../models/Place");
const fs    = require("fs");
const path  = require("path");

const getImagePaths = (files) =>
  files ? files.map((f) => "/uploads/" + f.filename) : [];

const deleteImages = (images = []) => {
  images.forEach((imgPath) => {
    const full = path.join(__dirname, "..", imgPath);
    if (fs.existsSync(full)) fs.unlinkSync(full);
  });
};

// POST PLACE
const postPlace = async (req, res) => {
  try {
    const { name, description, location, category } = req.body;
    const images = getImagePaths(req.files);

    const place = await Place.create({
      name, description, location, category,
      images,
      addedBy: req.user._id,
    });

    res.status(201).json({ message: "Place created successfully", place });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL PLACES
const getPlaces = async (req, res) => {
  try {
    const places = await Place.find().populate("addedBy", "name email");
    res.json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY PLACES
const getMyPlaces = async (req, res) => {
  try {
    const places = await Place.find({ addedBy: req.user._id })
      .populate("addedBy", "name email");
    res.json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE PLACE
const getPlace = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id)
      .populate("addedBy", "name email");
    if (!place) return res.status(404).json({ message: "Place not found" });
    res.json(place);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE PLACE
const updatePlace = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });

    if (place.addedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update this place" });

    const { name, description, location, category, removeImages } = req.body;

    place.name        = name        ?? place.name;
    place.description = description ?? place.description;
    place.location    = location    ?? place.location;
    place.category    = category    ?? place.category;

    if (removeImages) {
      const toRemove = Array.isArray(removeImages) ? removeImages : [removeImages];
      deleteImages(toRemove);
      place.images = place.images.filter((img) => !toRemove.includes(img));
    }

    if (req.files && req.files.length > 0) {
      place.images = [...(place.images || []), ...getImagePaths(req.files)];
    }

    await place.save();
    res.json({ message: "Place updated successfully", place });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE PLACE
const deletePlace = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });

    if (place.addedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to delete this place" });

    deleteImages(place.images);
    await place.deleteOne();
    res.json({ message: "Place deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// SAVE PLACE
const savePlace = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });

    const alreadySaved = place.savedBy?.includes(req.user._id);
    if (alreadySaved)
      return res.status(400).json({ message: "You have already saved this place" });

    if (!place.savedBy) place.savedBy = [];
    place.savedBy.push(req.user._id);
    await place.save();
    res.json({ message: "Place saved successfully", place });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UNSAVE PLACE
const unsavePlace = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });

    place.savedBy = (place.savedBy || []).filter(
      (id) => id.toString() !== req.user._id.toString()
    );
    await place.save();
    res.json({ message: "Place unsaved successfully", place });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY SAVED PLACES
const getMySavedPlaces = async (req, res) => {
  try {
    const places = await Place.find({ savedBy: req.user._id })
      .populate("addedBy", "name email");
    res.json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET PLACE SAVERS
const getPlaceSavers = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id)
      .populate("savedBy", "name email");
    if (!place) return res.status(404).json({ message: "Place not found" });

    if (place.addedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to view this data" });

    res.json({ savers: place.savedBy, count: place.savedBy.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD OR UPDATE REVIEW
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });
    if (place.addedBy.toString() === req.user._id.toString())
      return res.status(400).json({ message: "You cannot review your own place" });
    const existing = place.reviews.find(r => r.user.toString() === req.user._id.toString());
    if (existing) {
      existing.rating  = rating;
      existing.comment = comment || "";
    } else {
      place.reviews.push({ user: req.user._id, rating, comment: comment || "" });
    }
    await place.save();
    await place.populate("reviews.user", "name");
    res.json({ message: "Review saved", reviews: place.reviews });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// DELETE REVIEW
const deleteReview = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });
    place.reviews = place.reviews.filter(r => r.user.toString() !== req.user._id.toString());
    await place.save();
    res.json({ message: "Review deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// OWNER REPLY TO REVIEW
const replyToReview = async (req, res) => {
  try {
    const { reviewId, reply } = req.body;
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ message: "Place not found" });
    if (place.addedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Only the owner can reply" });
    const review = place.reviews.id(reviewId);
    if (!review) return res.status(404).json({ message: "Review not found" });
    review.ownerReply = reply;
    await place.save();
    res.json({ message: "Reply saved" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

module.exports = {
  postPlace, getPlaces, getMyPlaces, getPlace, updatePlace, deletePlace,
  savePlace, unsavePlace, getMySavedPlaces, getPlaceSavers,
  addReview, deleteReview, replyToReview,
};