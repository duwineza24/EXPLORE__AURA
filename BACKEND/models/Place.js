const mongoose = require("mongoose");

const placeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    location: {
      type: String,
      required: true
    },
    category: {
      type: String // e.g., Park, Café, Youth Center
    },
    images: [String],
    rating: {
      type: Number,
      default: 0
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
  savedBy: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
],
reviews: [
  {
    user:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating:     { type: Number, required: true, min: 1, max: 5 },
    comment:    { type: String, default: "" },
    ownerReply: { type: String, default: "" },
    createdAt:  { type: Date, default: Date.now },
  }
],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Place", placeSchema);