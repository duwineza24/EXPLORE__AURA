const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  applicant:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  answers: { type: Map, of: String, default: {} }, // { fullName: "John", phone: "078..." }
  appliedAt:   { type: Date, default: Date.now },
  status:      { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
});

const jobSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true },
    description: { type: String, required: true },
    location:    { type: String, required: true },
    pay:         { type: Number, required: true },
    date:        { type: Date,   required: true },
    category:    { type: String },
    requiredFields: [{ type: String }],  // e.g. ["fullName","phone","age","availability"]
contactEmail:  { type: String },     // employer's email for receiving applications
    images:      [{ type: String }], // ← array of image URLs/base64
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applications: [applicationSchema],
    isVerified:   { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);