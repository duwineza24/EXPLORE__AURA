const Service = require("../models/Service");
const fs      = require("fs");
const path    = require("path");

const getImagePaths = (files) =>
  files ? files.map((f) => "/uploads/" + f.filename) : [];

const deleteImages = (images = []) => {
  images.forEach((imgPath) => {
    const full = path.join(__dirname, "..", imgPath);
    if (fs.existsSync(full)) fs.unlinkSync(full);
  });
};

// POST SERVICE
const postService = async (req, res) => {
  try {
    const { title, description, category, location, price, contactPhone, contactWhatsApp, contactEmail } = req.body;
    const images = getImagePaths(req.files);

    const service = await Service.create({
      title, description, category, location, price,
      images, contactPhone, contactWhatsApp, contactEmail,
      provider: req.user._id,
    });

    res.status(201).json({ message: "Service posted successfully", service });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL SERVICES
const getServices = async (req, res) => {
  try {
    const services = await Service.find().populate("provider", "name email");
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY SERVICES
const getMyServices = async (req, res) => {
  try {
    const services = await Service.find({ provider: req.user._id })
      .populate("provider", "name email");
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE SERVICE
const getService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate("provider", "name email");
    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE SERVICE
const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    if (service.provider.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update this service" });

    const { title, description, category, location, price, removeImages, contactPhone, contactWhatsApp, contactEmail } = req.body;

    service.title       = title       ?? service.title;
    service.description = description ?? service.description;
    service.category    = category    ?? service.category;
    service.location    = location    ?? service.location;
    service.price       = price       ?? service.price;
    service.contactPhone       = contactPhone       ?? service.contactPhone;
    service.contactWhatsApp       = contactWhatsApp       ?? service.contactWhatsApp;
    service.contactEmail       = contactEmail       ?? service.contactEmail;

    if (removeImages) {
      const toRemove = Array.isArray(removeImages) ? removeImages : [removeImages];
      deleteImages(toRemove);
      service.images = service.images.filter((img) => !toRemove.includes(img));
    }

    if (req.files && req.files.length > 0) {
      service.images = [...(service.images || []), ...getImagePaths(req.files)];
    }

    await service.save();
    res.json({ message: "Service updated successfully", service });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE SERVICE
const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    if (service.provider.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to delete this service" });

    deleteImages(service.images);
    await service.deleteOne();
    res.json({ message: "Service deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// REQUEST SERVICE
const requestService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate("provider", "name email");
    if (!service) return res.status(404).json({ message: "Service not found" });

    if (service.provider._id.toString() === req.user._id.toString())
      return res.status(400).json({ message: "You cannot request your own service" });

    const alreadyRequested = service.requests?.some(
      (r) => r.requester.toString() === req.user._id.toString()
    );
    if (alreadyRequested)
      return res.status(400).json({ message: "You have already requested this service" });

    const { message, preferredDate } = req.body;
    service.requests.push({
      requester: req.user._id,
      message: message || "",
      preferredDate: preferredDate || null,
      requestedAt: new Date(),
      status: "pending",
    });

    await service.save();
    const createNotification = require("../utils/createNotification");
await createNotification({
  recipient: service.postedBy,
  type: "service_request",
  title: "New Service Request 🛠️",
  message: `${req.user.name} requested your service "${service.title}"`,
});
    res.json({ message: "Service request submitted successfully", service });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY REQUESTS (as customer)
const getMyRequests = async (req, res) => {
  try {
    const services = await Service.find({ "requests.requester": req.user._id })
      .populate("provider", "name email");

    const result = services.map((service) => {
      const myRequest = service.requests.find(
        (r) => r.requester.toString() === req.user._id.toString()
      );
      return {
        service: {
  _id: service._id, title: service.title, description: service.description,
  category: service.category, location: service.location,
  price: service.price, provider: service.provider, images: service.images,
  // only expose contact if this request was accepted
  contactPhone:    myRequest.status === "accepted" ? service.contactPhone    : null,
  contactWhatsApp: myRequest.status === "accepted" ? service.contactWhatsApp : null,
  contactEmail:    myRequest.status === "accepted" ? service.contactEmail    : null,
},
        request: myRequest,
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SERVICE REQUESTS (owner only)
const getServiceRequests = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate("requests.requester", "name email phone");
    if (!service) return res.status(404).json({ message: "Service not found" });

    if (service.provider.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to view requests" });

    res.json({
      service: service.title,
      totalRequests: service.requests.length,
      requests: service.requests,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE REQUEST STATUS
const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id, requesterId } = req.params;

    const validStatuses = ["pending", "accepted", "rejected", "completed"];
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const service = await Service.findById(id);
    if (!service) return res.status(404).json({ message: "Service not found" });

    if (service.provider.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update request status" });

    const request = service.requests.find(
      (r) => r.requester.toString() === requesterId
    );
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = status;
    await service.save();
    res.json({ message: "Request status updated to " + status, request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  postService, getServices, getMyServices, getService, updateService, deleteService,
  requestService, getMyRequests, getServiceRequests, updateRequestStatus,
};