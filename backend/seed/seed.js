import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Listing from '../models/Listing.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';

// Demo data. Images use Unsplash URLs.
const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=70`;

const listings = [
  { title: 'Sunny Beachfront Villa', city: 'Goa', country: 'India', propertyType: 'Villa', pricePerNight: 7500, maxGuests: 6, bedrooms: 3, beds: 4, bathrooms: 3,
    description: 'Wake up to the sound of waves in this airy villa steps from the sand. Private pool, outdoor dining and a full kitchen.',
    amenities: ['Wifi', 'Pool', 'Kitchen', 'Air conditioning', 'Parking'], images: [img('photo-1499793983690-e29da59ef1c2')] },
  { title: 'Cozy Mountain Cabin', city: 'Manali', country: 'India', propertyType: 'Cabin', pricePerNight: 3200, maxGuests: 4, bedrooms: 2, beds: 2, bathrooms: 1,
    description: 'A warm wooden cabin surrounded by pine forest with fireplace and valley views.',
    amenities: ['Wifi', 'Fireplace', 'Kitchen', 'Heating'], images: [img('photo-1518780664697-55e3ad937233')] },
  { title: 'Modern City Apartment', city: 'Mumbai', country: 'India', propertyType: 'Apartment', pricePerNight: 4500, maxGuests: 3, bedrooms: 1, beds: 2, bathrooms: 1,
    description: 'Stylish apartment close to cafes and the metro. Perfect for business or a city break.',
    amenities: ['Wifi', 'Air conditioning', 'Kitchen', 'Workspace', 'Gym'], images: [img('photo-1502672260266-1c1ef2d93688')] },
  { title: 'Heritage Haveli Stay', city: 'Jaipur', country: 'India', propertyType: 'House', pricePerNight: 5400, maxGuests: 5, bedrooms: 3, beds: 3, bathrooms: 2,
    description: 'Restored haveli with painted courtyards, rooftop terrace and local breakfast included.',
    amenities: ['Wifi', 'Breakfast', 'Air conditioning', 'Terrace'], images: [img('photo-1564013799919-ab600027ffc6')] },
  { title: 'Lakeview Farm Stay', city: 'Pune', country: 'India', propertyType: 'Farm stay', pricePerNight: 2800, maxGuests: 6, bedrooms: 2, beds: 4, bathrooms: 2,
    description: 'Quiet farm stay beside a lake. Fresh produce, bonfire evenings and bird watching.',
    amenities: ['Wifi', 'Parking', 'Bonfire', 'Kitchen'], images: [img('photo-1505691938895-1758d7feb511')] },
  { title: 'Seaside Beach House', city: 'Kochi', country: 'India', propertyType: 'Beach house', pricePerNight: 6100, maxGuests: 5, bedrooms: 2, beds: 3, bathrooms: 2,
    description: 'Breezy beach house with a hammock deck and a short walk to Fort Kochi.',
    amenities: ['Wifi', 'Air conditioning', 'Kitchen', 'Beach access'], images: [img('photo-1512917774080-9991f1c4c750')] },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Clearing old data...');
  await Promise.all([User.deleteMany(), Listing.deleteMany(), Booking.deleteMany(), Review.deleteMany()]);

  // Use create() (not insertMany) so the password hashing hook runs.
  const host = await User.create({ name: 'Hannah Host', email: 'host@comenstay.com', password: 'password123', role: 'host' });
  const guest = await User.create({ name: 'Gary Guest', email: 'guest@comenstay.com', password: 'password123', role: 'guest' });

  const created = await Listing.insertMany(listings.map((l) => ({ ...l, host: host._id })));

  // A past stay so the demo guest can leave a review right away.
  const past = new Date(Date.now() - 20 * 86400000);
  const pastEnd = new Date(Date.now() - 17 * 86400000);
  await Booking.create({
    listing: created[0]._id, guest: guest._id, checkIn: past, checkOut: pastEnd,
    guests: 2, nights: 3, totalPrice: 3 * created[0].pricePerNight,
  });

  console.log(`Seeded ${created.length} listings.`);
  console.log('Host login : host@comenstay.com / password123');
  console.log('Guest login: guest@comenstay.com / password123');
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
