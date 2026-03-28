const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");


const i18n = require("./config/i18n");
const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const eventRoutes = require("./routes/eventRoutes");
const placeRoutes = require("./routes/placeRoutes");
const itemRoutes = require("./routes/itemRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const adminRoutes = require("./routes/adminRoutes");

dotenv.config();

// Connect to database
connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads")); 
app.use(i18n.init);

app.use((req, res, next) => {
  const lang = req.query.lang;
  if (lang && ["en", "rw"].includes(lang)) {
    req.setLocale(lang);
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/places", placeRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/admin", adminRoutes);


app.get("/", (req, res) => {
  res.send("Explore Aura API is running...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});