import { Router } from 'express';
import {
  getListings, getListing, getAvailability, createListing,
  updateListing, deleteListing, myListings,
} from '../controllers/listingController.js';
import { getReviews, addReview } from '../controllers/reviewController.js';
import { protect, hostOnly } from '../middleware/auth.js';

const router = Router();
router.get('/', getListings);
// NOTE: static path must be registered before "/:id" or it would be treated as an id.
router.get('/mine/all', protect, hostOnly, myListings);
router.get('/:id', getListing);
router.get('/:id/availability', getAvailability);
router.post('/', protect, hostOnly, createListing);
router.put('/:id', protect, hostOnly, updateListing);
router.delete('/:id', protect, hostOnly, deleteListing);

router.get('/:listingId/reviews', getReviews);
router.post('/:listingId/reviews', protect, addReview);
export default router;
