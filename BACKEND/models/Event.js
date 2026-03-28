const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true },
    description: { type: String, required: true },
    location:    { type: String, required: true },
    date:        { type: Date,   required: true },
    cost:        { type: Number, default: 0 },
    isPaid:      { type: Boolean, default: false },
ticketPrice: { type: Number,  default: 0 },
paymentInfo: { type: String,  default: "" }, // e.g. "Pay at the door - KCB Bank Kigali"
    category:    { type: String },
    images:      [{ type: String }], // ← array of image URLs/base64
    

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    attendees: [{
  user:       { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  ticketCode: { type: String },
  paidStatus: { type: String, enum: ["free", "pending_payment", "claimed"], default: "free" },
  rsvpedAt:   { type: Date, default: Date.now },
}],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);