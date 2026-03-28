const Item = require("../models/Item");
const fs   = require("fs");
const path = require("path");

const getImagePaths = (files) =>
  files ? files.map((f) => "/uploads/" + f.filename) : [];

const deleteImages = (images = []) => {
  images.forEach((imgPath) => {
    const full = path.join(__dirname, "..", imgPath);
    if (fs.existsSync(full)) fs.unlinkSync(full);
  });
};

// POST ITEM
const postItem = async (req, res) => {
  try {
   const { name, description, category, price, status, location, contactPhone, contactWhatsApp, contactEmail } = req.body;
    const images = getImagePaths(req.files);

    const item = await Item.create({
      name, description, category, price, status, location,
      images,
      seller: req.user._id,
      contactPhone, contactWhatsApp, contactEmail
    });

    res.status(201).json({ message: "Item posted successfully", item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL ITEMS
const getItems = async (req, res) => {
  try {
   const items = await Item.find().populate("seller", "name email").populate("interestedBuyers", "_id");
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY ITEMS
const getMyItems = async (req, res) => {
  try {
    const items = await Item.find({ seller: req.user._id })
      .populate("seller", "name email");
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE ITEM
const getItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate("seller", "name email");
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE ITEM
const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (item.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update this item" });

    const { name, description, category, price, location, removeImages, contactPhone, contactWhatsApp, contactEmail } = req.body;

    item.name        = name        ?? item.name;
    item.description = description ?? item.description;
    item.category    = category    ?? item.category;
    item.price       = price       ?? item.price;
    item.location    = location    ?? item.location;
    item.contactPhone    = contactPhone    ?? item.contactPhone;
item.contactWhatsApp = contactWhatsApp ?? item.contactWhatsApp;
item.contactEmail    = contactEmail    ?? item.contactEmail;

    if (removeImages) {
      const toRemove = Array.isArray(removeImages) ? removeImages : [removeImages];
      deleteImages(toRemove);
      item.images = item.images.filter((img) => !toRemove.includes(img));
    }

    if (req.files && req.files.length > 0) {
      item.images = [...(item.images || []), ...getImagePaths(req.files)];
    }

    await item.save();
    res.json({ message: "Item updated successfully", item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE ITEM
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (item.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to delete this item" });

    deleteImages(item.images);
    await item.deleteOne();
    res.json({ message: "Item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE ITEM STATUS
const updateItemStatus = async (req, res) => {
  try {
    const { status, buyerId } = req.body;
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (item.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update status" });

    const validStatuses = ["available", "sold", "borrowed", "returned"];
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: "Invalid status" });

    item.status = status;
    if (buyerId) item.buyer = buyerId;

    await item.save();
    res.json({ message: "Item status updated", item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// EXPRESS INTEREST
const expressInterest = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("seller", "name email phone");
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (item.seller._id.toString() === req.user._id.toString())
      return res.status(400).json({ message: "You cannot buy your own item" });

   if (item.status === "sold")
  return res.status(400).json({ message: "This item is no longer available" });

  const alreadyInterested = item.interestedBuyers?.some(b => b.user?.toString() === req.user._id.toString());
if (alreadyInterested)
  return res.status(200).json({
    message: "You have already expressed interest",
    alreadyInterested: true,
    sellerContact: {
      phone:    item.contactPhone    || null,
      whatsApp: item.contactWhatsApp || null,
      email:    item.contactEmail    || null,
    }
  });

    if (!item.interestedBuyers) item.interestedBuyers = [];
   const { message } = req.body;
item.interestedBuyers.push({ user: req.user._id, message: message || "" });
    await item.save();
const createNotification = require("../utils/createNotification");
await createNotification({
  recipient: item.seller._id,
  type: "item_interest",
  title: "Someone is Interested! 🛒",
  message: `${req.user.name} expressed interest in "${item.name}"`,
});
    res.json({
  message: "Interest expressed successfully",
  item,
  sellerContact: {
    phone:    item.contactPhone    || null,
    whatsApp: item.contactWhatsApp || null,
    email:    item.contactEmail    || null,
  }
});
console.log("contactPhone:", item.contactPhone);
console.log("contactWhatsApp:", item.contactWhatsApp);  
console.log("contactEmail:", item.contactEmail);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET INTERESTED BUYERS
const getInterestedBuyers = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate("interestedBuyers.user", "name email phone");
    if (!item) return res.status(404).json({ message: "Item not found" });
    if (item.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to view buyers" });
    // Support both old format (ObjectId) and new format ({ user, message })
    const buyers = item.interestedBuyers.map(b => {
      if (b.user) return b; // new format
      return { user: b, message: "", expressedAt: null }; // old format fallback
    });
    res.json({ buyers, count: buyers.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  postItem, getItems, getMyItems, getItem, updateItem, deleteItem,
  updateItemStatus, expressInterest, getInterestedBuyers,
};