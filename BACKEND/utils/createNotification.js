const Notification = require("../models/Notification");

const createNotification = async ({ recipient, type, title, message, link }) => {
  try {
    await Notification.create({ recipient, type, title, message, link: link || "" });
  } catch (err) {
    console.log("Notification error:", err.message);
  }
};

module.exports = createNotification;