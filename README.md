# ComeNStay - Full Stack Airbnb Clone (MERN)

ComeNStay is a rental marketplace where **hosts** list properties and **guests** search, book, review and save them.

- **Frontend:** React 18, Vite, React Router, Axios
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Auth:** JWT (Bearer token) + bcrypt password hashing

---

## 1. Quick start

### Prerequisites
- Node.js 18+ (`node -v`)
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a free MongoDB Atlas connection string

### Steps

```bash
# 1. Install dependencies for root, backend and frontend
npm run install:all

# 2. Create the backend environment file
cp backend/.env.example backend/.env
#    (edit MONGO_URI / JWT_SECRET if needed)

# 3. Load demo data (users + listings + one past booking)
npm run seed

# 4. Start API (port 5000) and website (port 5173) together
npm run dev
```

Open **http://localhost:5173**.

| Role  | Email                  | Password      |
|-------|------------------------|---------------|
| Host  | host@comenstay.com     | password123   |
| Guest | guest@comenstay.com    | password123   |

The guest account has a past stay at "Sunny Beachfront Villa", so you can post a review immediately.

Run separately if you prefer: `cd backend && npm run dev` and `cd frontend && npm run dev`.

> Note: the file `_gitignore` at the project root is the git ignore file. Rename it to `.gitignore` after extracting (some download tools hide dot-files).

---

## 2. Folder structure

```
ComeNStay/
├── package.json            Root scripts: install:all, seed, dev (runs both apps with concurrently)
├── _gitignore              Rename to .gitignore (ignores node_modules, .env, dist)
├── README.md               This guide
├── backend/
│   ├── package.json        Backend dependencies and scripts
│   ├── .env.example        Template for environment variables
│   ├── server.js           Entry point: Express app, middleware, routes, DB connect
│   ├── config/db.js        MongoDB connection
│   ├── models/             Mongoose schemas (data layer)
│   │   ├── User.js
│   │   ├── Listing.js
│   │   ├── Booking.js
│   │   └── Review.js
│   ├── middleware/
│   │   ├── auth.js         protect (JWT check) + hostOnly (role check)
│   │   └── error.js        404 handler, central error handler, asyncHandler
│   ├── controllers/        Business logic for each resource
│   │   ├── authController.js
│   │   ├── listingController.js
│   │   ├── bookingController.js
│   │   └── reviewController.js
│   ├── routes/             URL → controller mapping
│   │   ├── authRoutes.js
│   │   ├── listingRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── reviewRoutes.js
│   └── seed/seed.js        Demo data script
└── frontend/
    ├── package.json
    ├── vite.config.js      Dev server + proxy of /api to :5000
    ├── index.html          HTML shell
    └── src/
        ├── main.jsx        React entry: Router + AuthProvider
        ├── App.jsx         Route table
        ├── index.css       All styling
        ├── api/client.js   Axios instance with JWT interceptor
        ├── context/AuthContext.jsx   Global login state
        ├── components/     Navbar, Footer, ListingCard, StarRating, ProtectedRoute
        └── pages/          Home, ListingDetails, Login, Register, MyBookings,
                            Wishlist, HostDashboard, ListingForm
```

---

## 3. Architecture

```
 Browser (React SPA, :5173)
        │  axios  →  /api/...   (Vite proxy in dev)
        ▼
 Express API (:5000)
   server.js → routes → [middleware: protect/hostOnly] → controllers → models
        ▼
 MongoDB  (users, listings, bookings, reviews)
```

Request lifecycle on the backend:
1. `server.js` applies `cors`, `express.json()`, `morgan` logging.
2. The route file matches the URL (e.g. `POST /api/bookings`).
3. `protect` reads the `Authorization: Bearer <jwt>` header, verifies it, loads the user into `req.user`.
4. The controller validates input, talks to Mongoose models, returns JSON.
5. Any thrown error is caught by `asyncHandler` and formatted by `errorHandler`.

---

## 4. Data model

| Collection | Key fields | Notes |
|---|---|---|
| **User** | name, email (unique), password (hashed, hidden by default), role (`guest`/`host`), wishlist[] → Listing | Password hashed in a `pre('save')` hook |
| **Listing** | host → User, title, description, propertyType, pricePerNight, city, country, maxGuests, bedrooms, beds, bathrooms, amenities[], images[], avgRating, numReviews | `avgRating`/`numReviews` are denormalized for fast cards |
| **Booking** | listing → Listing, guest → User, checkIn, checkOut, guests, nights, totalPrice, status (`confirmed`/`cancelled`) | Price is computed on the server, never trusted from the client |
| **Review** | listing, user, rating 1-5, comment | Unique index (listing + user): one review per guest per listing |

---

## 5. API reference

Base URL: `/api`. 🔒 = needs token, 🏠 = host only.

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Create account `{name,email,password,role}` → `{token,user}` |
| POST | `/auth/login` | `{email,password}` → `{token,user}` |
| GET | `/auth/me` 🔒 | Current user (used to restore session) |
| GET | `/auth/wishlist` 🔒 | Saved listings (populated) |
| POST | `/auth/wishlist/:listingId` 🔒 | Toggle save/unsave |

### Listings
| Method | Path | Description |
|---|---|---|
| GET | `/listings` | Search + filter + sort + paginate (see below) |
| GET | `/listings/:id` | Single listing with host info |
| GET | `/listings/:id/availability` | Already booked date ranges |
| GET | `/listings/mine/all` 🔒🏠 | Host's own listings |
| POST | `/listings` 🔒🏠 | Create |
| PUT | `/listings/:id` 🔒🏠 | Update (owner only) |
| DELETE | `/listings/:id` 🔒🏠 | Delete (owner only) |

`GET /listings` query params: `search`, `city`, `type`, `minPrice`, `maxPrice`, `guests`, `checkIn`, `checkOut`, `sort` (`newest|priceAsc|priceDesc|rating`), `page`, `limit`.

### Bookings 🔒
| Method | Path | Description |
|---|---|---|
| POST | `/bookings` | `{listingId,checkIn,checkOut,guests}` |
| GET | `/bookings/mine` | Guest's trips |
| GET | `/bookings/host` 🏠 | Reservations on the host's listings |
| PATCH | `/bookings/:id/cancel` | Guest or listing's host cancels |

### Reviews
| Method | Path | Description |
|---|---|---|
| GET | `/listings/:listingId/reviews` | List reviews |
| POST | `/listings/:listingId/reviews` 🔒 | Add review (must have a started, confirmed stay) |
| DELETE | `/reviews/:id` 🔒 | Delete own review |

---

## 6. File-by-file explanation

### Root
- **package.json** - defines `install:all`, `seed`, and `dev` (runs backend + frontend in parallel via `concurrently`).
- **_gitignore** - ignores `node_modules/`, `dist/`, `.env`, logs.

### Backend
- **server.js** - creates the Express app, enables CORS for `CLIENT_URL`, parses JSON, mounts the four route groups under `/api`, adds 404 + error handlers, connects to MongoDB then starts listening.
- **config/db.js** - `mongoose.connect(MONGO_URI)`; exits if it fails.
- **models/User.js** - schema + bcrypt hashing hook + `matchPassword()` method. `password` has `select:false`, so queries never leak it unless explicitly requested.
- **models/Listing.js** - property schema with a text index.
- **models/Booking.js** - reservation schema with stored `nights` and `totalPrice`.
- **models/Review.js** - review schema, unique index, and static `recalculate()` that re-aggregates the listing's average rating.
- **middleware/auth.js** - `protect` (JWT verification) and `hostOnly` (role gate).
- **middleware/error.js** - `notFound`, `errorHandler` (maps Mongoose validation / cast / duplicate errors to 400), and `asyncHandler`.
- **controllers/authController.js** - register, login, me, wishlist toggle/list. Issues JWTs.
- **controllers/listingController.js** - builds the Mongo filter from query params; excludes listings with overlapping bookings when dates are supplied; CRUD with ownership checks.
- **controllers/bookingController.js** - validates dates, guest count, no self-booking, checks overlap, computes price, creates booking; lists and cancels.
- **controllers/reviewController.js** - checks the user actually stayed, creates/deletes reviews, recalculates ratings.
- **routes/*.js** - connect URLs to controllers and attach middleware. In `listingRoutes.js`, `/mine/all` is declared before `/:id` so it is not mistaken for an id.
- **seed/seed.js** - wipes collections and inserts 2 users, 6 listings and 1 past booking.

### Frontend
- **index.html / main.jsx** - mounts React inside `BrowserRouter` and `AuthProvider`.
- **App.jsx** - declares routes; wraps private pages in `ProtectedRoute`.
- **api/client.js** - Axios instance; request interceptor adds the token from `localStorage`.
- **context/AuthContext.jsx** - holds `user`; provides `login`, `register`, `logout`, `toggleWishlist`; restores session via `/auth/me` on page load.
- **components/Navbar.jsx** - links change with login state and role.
- **components/ProtectedRoute.jsx** - redirects anonymous users to `/login`, non-hosts away from host pages.
- **components/ListingCard.jsx** - grid card with wishlist heart.
- **components/StarRating.jsx, Footer.jsx** - small presentational pieces.
- **pages/Home.jsx** - search bar, filters, sorting, pagination.
- **pages/ListingDetails.jsx** - details, amenities, booked dates, live price calculator, booking form, reviews.
- **pages/Login.jsx / Register.jsx** - auth forms.
- **pages/MyBookings.jsx** - the guest's trips with cancel.
- **pages/Wishlist.jsx** - saved listings.
- **pages/HostDashboard.jsx** - stats, listing table, reservations.
- **pages/ListingForm.jsx** - create/edit listing (one component, mode decided by `:id`).
- **index.css** - global styles.

---

## 7. Detailed flows

### A. Sign up / log in
1. `Register.jsx` → `AuthContext.register()` → `POST /api/auth/register`.
2. Controller checks the email is free, creates the user (password hashed by the model hook), returns `{token, user}`.
3. The context stores the token in `localStorage` and the user in state.
4. Every later request carries the token (Axios interceptor). On refresh, `/auth/me` restores the session.

### B. Search for a stay
1. User fills the search bar on `Home.jsx` and presses Search → `applied` state changes.
2. `useEffect` calls `GET /api/listings?search=goa&checkIn=...&checkOut=...&page=1`.
3. `getListings` builds a filter (regex on title/city/country, price range, guests ≥, type), removes listings with overlapping confirmed bookings, sorts, paginates, returns `{items,total,pages}`.

### C. Book a stay
1. On `ListingDetails.jsx` the user picks dates; the page computes nights × price live.
2. Reserve → `POST /api/bookings` (requires login).
3. Server checks: valid dates, not in the past, not your own listing, guest limit, **no overlap**: an existing booking conflicts when `existing.checkIn < new.checkOut` AND `existing.checkOut > new.checkIn`.
4. Server computes `nights` and `totalPrice` itself and saves. Response → UI shows confirmation and refreshes booked dates.

### D. Review
1. The guest submits a rating/comment → `POST /api/listings/:id/reviews`.
2. Server verifies a confirmed booking whose check-in date has passed, creates the review, then `Review.recalculate()` updates `avgRating` and `numReviews` on the listing.

### E. Host workflow
1. Register as host → redirected to `/host`.
2. **New listing** → `ListingForm` → `POST /api/listings` (`protect` + `hostOnly`).
3. Dashboard shows own listings, earnings from confirmed bookings, and reservations from guests.
4. Edit / delete are rejected with 403 unless `listing.host` equals the logged-in user.

### F. Wishlist
Heart click → `POST /api/auth/wishlist/:id` toggles the id in `user.wishlist`; the context updates so every card re-renders its heart.

---

## 8. Security notes
- Passwords hashed with bcrypt; JWT secret from environment.
- Ownership and role checks on every write endpoint.
- Price and nights calculated on the server.
- Regex input in search is escaped.
- Before production: add `helmet`, rate limiting, input validation (e.g. zod), HTTPS, and real image uploads.

## 9. Ideas for extension
Image upload (Multer + Cloudinary), payments (Stripe/Razorpay), maps (Leaflet), host/guest messaging, email notifications, admin panel, tests (Jest + Supertest).

## 10. Troubleshooting
| Problem | Fix |
|---|---|
| `MongoDB connection error` | Start MongoDB or use an Atlas URI in `backend/.env` |
| Frontend shows network errors | Make sure the API is running on port 5000 |
| `401 Not authenticated` | Log in again; the token may have expired |
| Port already in use | Change `PORT` in `.env` and the proxy target in `vite.config.js` |
