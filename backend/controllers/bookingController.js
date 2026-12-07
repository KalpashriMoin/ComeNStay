import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';
import { asyncHandler } from '../middleware/error.js';

// POST /api/bookings
export const createBooking = asyncHandler(async (req, res) => {
  const { listingId, checkIn, checkOut, guests } = req.body;
  const listing = await Listing.findById(listingId);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (isNaN(start) || isNaN(end) || end <= start) {
    return res.status(400).json({ message: 'Invalid dates' });
  }
  if (start < new Date(new Date().setHours(0, 0, 0, 0))) {
    return res.status(400).json({ message: 'Check-in cannot be in the past' });
  }
  if (listing.host.toString() === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot book your own listing' });
  }
  if (Number(guests) > listing.maxGuests) {
    return res.status(400).json({ message: `Max ${listing.maxGuests} guests allowed` });
  }

  // Overlap check: existing.checkIn < new.checkOut AND existing.checkOut > new.checkIn
  const clash = await Booking.findOne({
    listing: listingId,
    status: 'confirmed',
    checkIn: { $lt: end },
    checkOut: { $gt: start },
  });
  if (clash) return res.status(409).json({ message: 'Those dates are not available' });

  const nights = Math.round((end - start) / 86400000);
  const booking = await Booking.create({
    listing: listingId,
    guest: req.user._id,
    checkIn: start,
    checkOut: end,
    guests: Number(guests) || 1,
    nights,
    totalPrice: nights * listing.pricePerNight,
  });
  res.status(201).json(booking);
});

// GET /api/bookings/mine
export const myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ guest: req.user._id })
    .sort({ createdAt: -1 })
    .populate('listing', 'title city country images pricePerNight');
  res.json(bookings);
});

// GET /api/bookings/host  -> bookings on the host's listings
export const hostBookings = asyncHandler(async (req, res) => {
  const ids = await Listing.find({ host: req.user._id }).distinct('_id');
  const bookings = await Booking.find({ listing: { $in: ids } })
    .sort({ createdAt: -1 })
    .populate('listing', 'title city')
    .populate('guest', 'name email');
  res.json(bookings);
});

// PATCH /api/bookings/:id/cancel
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('listing', 'host');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  const isGuest = booking.guest.toString() === req.user._id.toString();
  const isHost = booking.listing.host.toString() === req.user._id.toString();
  if (!isGuest && !isHost) return res.status(403).json({ message: 'Not allowed' });
  booking.status = 'cancelled';
  await booking.save();
  res.json(booking);
});
