import Listing from '../models/Listing.js';
import Booking from '../models/Booking.js';
import { asyncHandler } from '../middleware/error.js';

// GET /api/listings?search=&city=&type=&minPrice=&maxPrice=&guests=&checkIn=&checkOut=&sort=&page=&limit=
export const getListings = asyncHandler(async (req, res) => {
  const { search, city, type, minPrice, maxPrice, guests, checkIn, checkOut, sort } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 12, 50);

  const filter = {};
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: rx }, { city: rx }, { country: rx }];
  }
  if (city) filter.city = new RegExp(`^${city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  if (type) filter.propertyType = type;
  if (guests) filter.maxGuests = { $gte: Number(guests) };
  if (minPrice || maxPrice) {
    filter.pricePerNight = {};
    if (minPrice) filter.pricePerNight.$gte = Number(minPrice);
    if (maxPrice) filter.pricePerNight.$lte = Number(maxPrice);
  }

  // Exclude listings that already have a confirmed booking overlapping the requested dates.
  if (checkIn && checkOut) {
    const busy = await Booking.find({
      status: 'confirmed',
      checkIn: { $lt: new Date(checkOut) },
      checkOut: { $gt: new Date(checkIn) },
    }).distinct('listing');
    filter._id = { $nin: busy };
  }

  const sortMap = {
    priceAsc: { pricePerNight: 1 },
    priceDesc: { pricePerNight: -1 },
    rating: { avgRating: -1 },
    newest: { createdAt: -1 },
  };

  const [items, total] = await Promise.all([
    Listing.find(filter)
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('host', 'name avatar'),
    Listing.countDocuments(filter),
  ]);

  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/listings/:id
export const getListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('host', 'name avatar createdAt');
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json(listing);
});

// GET /api/listings/:id/availability  -> list of booked ranges
export const getAvailability = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ listing: req.params.id, status: 'confirmed' }).select(
    'checkIn checkOut -_id'
  );
  res.json(bookings);
});

// POST /api/listings  (host)
export const createListing = asyncHandler(async (req, res) => {
  const body = { ...req.body, host: req.user._id };
  if (typeof body.amenities === 'string') body.amenities = body.amenities.split(',').map((s) => s.trim()).filter(Boolean);
  if (typeof body.images === 'string') body.images = body.images.split('\n').map((s) => s.trim()).filter(Boolean);
  const listing = await Listing.create(body);
  res.status(201).json(listing);
});

// PUT /api/listings/:id  (owner)
export const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.host.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your listing' });
  }
  const { host, avgRating, numReviews, ...allowed } = req.body;
  Object.assign(listing, allowed);
  await listing.save();
  res.json(listing);
});

// DELETE /api/listings/:id  (owner)
export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.host.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your listing' });
  }
  await listing.deleteOne();
  res.json({ message: 'Listing deleted' });
});

// GET /api/listings/mine/all  (host)
export const myListings = asyncHandler(async (req, res) => {
  res.json(await Listing.find({ host: req.user._id }).sort({ createdAt: -1 }));
});
