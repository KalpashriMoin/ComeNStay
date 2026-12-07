import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    propertyType: {
      type: String,
      enum: ['Apartment', 'House', 'Villa', 'Cabin', 'Beach house', 'Farm stay'],
      default: 'Apartment',
    },
    pricePerNight: { type: Number, required: true, min: 1 },
    city: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    address: { type: String, default: '' },
    maxGuests: { type: Number, default: 2, min: 1 },
    bedrooms: { type: Number, default: 1, min: 0 },
    beds: { type: Number, default: 1, min: 1 },
    bathrooms: { type: Number, default: 1, min: 0 },
    amenities: [{ type: String }],
    images: [{ type: String }],
    avgRating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Text index powers keyword search on title / city / country.
listingSchema.index({ title: 'text', city: 'text', country: 'text' });

export default mongoose.model('Listing', listingSchema);
