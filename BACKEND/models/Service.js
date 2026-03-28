const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    category: {
      type: String
    },
    location: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    images: [String],
    rating: {
      type: Number,
      default: 0
    },
    contactPhone: { type: String, default: "" },
contactWhatsApp: { type: String, default: "" },
contactEmail: { type: String, default: "" },
    requests: [
  {
    requester:     { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    message:       { type: String, default: "" },
    preferredDate: { type: Date, default: null },
    requestedAt:   { type: Date, default: Date.now },
    status:        { type: String, enum: ["pending", "accepted", "rejected", "completed"], default: "pending" },
  },
],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);