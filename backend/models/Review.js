import mongoose from 'mongoose';
import Listing from './Listing.js';

const reviewSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

// One review per user per listing.
reviewSchema.index({ listing: 1, user: 1 }, { unique: true });

// Recalculate the listing's average rating and review count.
reviewSchema.statics.recalculate = async function (listingId) {
  const [stats] = await this.aggregate([
    { $match: { listing: new mongoose.Types.ObjectId(listingId) } },
    { $group: { _id: '$listing', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Listing.findByIdAndUpdate(listingId, {
    avgRating: stats ? Math.round(stats.avg * 10) / 10 : 0,
    numReviews: stats ? stats.count : 0,
  });
};

export default mongoose.model('Review', reviewSchema);
