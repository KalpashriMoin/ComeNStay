import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import { asyncHandler } from '../middleware/error.js';

// GET /api/listings/:listingId/reviews
export const getReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ listing: req.params.listingId })
    .sort({ createdAt: -1 })
    .populate('user', 'name avatar');
  res.json(reviews);
});

// POST /api/listings/:listingId/reviews
// Only guests who have a confirmed, already-started stay may review.
export const addReview = asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  const { rating, comment } = req.body;

  const stayed = await Booking.findOne({
    listing: listingId,
    guest: req.user._id,
    status: 'confirmed',
    checkIn: { $lte: new Date() },
  });
  if (!stayed) {
    return res.status(403).json({ message: 'You can only review places you have stayed at' });
  }

  const review = await Review.create({ listing: listingId, user: req.user._id, rating, comment });
  await Review.recalculate(listingId);
  res.status(201).json(await review.populate('user', 'name avatar'));
});

// DELETE /api/reviews/:id
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (review.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your review' });
  }
  await review.deleteOne();
  await Review.recalculate(review.listing);
  res.json({ message: 'Review deleted' });
});
