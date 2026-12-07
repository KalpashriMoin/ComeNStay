import { Router } from 'express';
import { register, login, me, toggleWishlist, getWishlist } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, me);
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/:listingId', protect, toggleWishlist);
export default router;
