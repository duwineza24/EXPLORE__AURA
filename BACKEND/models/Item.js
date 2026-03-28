const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    category: {
      type: String
    },
    price: {
      type: Number,
      default: 0
    },
   status: {
  type: String,
  enum: ["buy", "borrow", "free", "sold"],
  default: "buy"
},
    location: {
      type: String,
      required: true
    },
    images: [String],
    contactPhone:    { type: String, default: "" },
contactWhatsApp: { type: String, default: "" },
contactEmail:    { type: String, default: "" },
interestedBuyers: [{
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  message: { type: String, default: "" },
  expressedAt: { type: Date, default: Date.now },
}],
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", itemSchema);