import { Router } from 'express';
import { createBooking, myBookings, hostBookings, cancelBooking } from '../controllers/bookingController.js';
import { protect, hostOnly } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.post('/', createBooking);
router.get('/mine', myBookings);
router.get('/host', hostOnly, hostBookings);
router.patch('/:id/cancel', cancelBooking);
export default router;
