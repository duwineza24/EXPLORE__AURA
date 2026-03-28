const Job = require("../models/Job");
const Service = require("../models/Service");
const Item = require("../models/Item");
const Event = require("../models/Event");
const Place = require("../models/Place");
const User = require("../models/User");

// GET ALL UNVERIFIED LISTINGS
const getPendingListings = async (req, res) => {
  try {
    const jobs = await Job.find({ verified: false });
    const services = await Service.find({ verified: false });
    const items = await Item.find({ verified: false });
    const events = await Event.find({ verified: false });
    const places = await Place.find({ verified: false });

    res.json({ jobs, services, items, events, places });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// VERIFY LISTING
const verifyListing = async (req, res) => {
  try {
    const { type, id } = req.body; // type: Job, Service, Item, Event, Place

    let Model;
    if (type === "Job") Model = Job;
    else if (type === "Service") Model = Service;
    else if (type === "Item") Model = Item;
    else if (type === "Event") Model = Event;
    else if (type === "Place") Model = Place;
    else return res.status(400).json({ message: "Invalid type" });

    const listing = await Model.findById(id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });

    listing.verified = true;
    await listing.save();

    res.json({ message: `${type} verified successfully`, listing });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL USERS (for admin)
const getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPendingListings, verifyListing, getUsers };