import express from 'express';
import { 
  createBooking, 
  getUserBookings, 
  getFarmhouseBookings, 
  getOwnerBookings,
  updateBookingStatus
} from '../controllers/bookingControllers.js';

const router = express.Router();

router.post('/create', createBooking);
router.get('/my-bookings', getUserBookings);
router.get('/farmhouse/:farmhouseId', getFarmhouseBookings);
router.get('/owner-bookings', getOwnerBookings);
router.put('/update-status/:bookingId', updateBookingStatus);

export default router;