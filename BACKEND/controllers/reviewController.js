const Review = require("../models/Review");

// POST REVIEW
const postReview = async (req, res) => {
  try {
    const { rating, comment, targetType, targetId } = req.body;

    const review = await Review.create({
      rating,
      comment,
      targetType,
      targetId,
      user: req.user._id
    });

    res.status(201).json({ message: req.__("review.posted_successfully"), review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET REVIEWS FOR A TARGET
const getReviews = async (req, res) => {
  try {
    const { targetType, targetId } = req.query;

    const reviews = await Review.find({ targetType, targetId }).populate("user", "name email");

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { postReview, getReviews };