import express from 'express';
import { 
  createBooking, 
  getUserBookings, 
  getFarmhouseBookings, 
  getOwnerBookings 
} from '../controllers/bookingControllers.js';

const router = express.Router();

router.post('/create', createBooking);
router.get('/my-bookings', getUserBookings);
router.get('/farmhouse/:farmhouseId', getFarmhouseBookings);
router.get('/owner-bookings', getOwnerBookings); // Add this line

export default router;