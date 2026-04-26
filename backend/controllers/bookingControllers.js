import { Booking } from "../models/Booking.js";
import { Farmhouse } from "../models/Farmhouse.js";
import TryCatch from "../utils/tryCatch.js";

export const createBooking = TryCatch(async (req, res) => {
  const { farmhouseId, checkIn, checkOut, guests, totalDays, totalPrice } = req.body;

  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  // Validate farmhouse exists
  const farmhouse = await Farmhouse.findById(farmhouseId);
  if (!farmhouse) {
    return res.status(404).json({ message: "Farmhouse not found" });
  }

  // Validate dates
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (checkInDate < today) {
    return res.status(400).json({ message: "Check-in date cannot be in the past" });
  }

  if (checkOutDate <= checkInDate) {
    return res.status(400).json({ message: "Check-out date must be after check-in date" });
  }

  // Calculate actual days to prevent manipulation
  const actualTimeDiff = checkOutDate.getTime() - checkInDate.getTime();
  const actualDaysDiff = Math.ceil(actualTimeDiff / (1000 * 3600 * 24));
  
  // Validate calculated days match
  if (actualDaysDiff !== totalDays) {
    return res.status(400).json({ message: "Invalid booking duration calculation" });
  }

  // DAY-WISE VALIDATION: Calculate price based on days only (not guests)
  const calculatedPrice = actualDaysDiff * farmhouse.price;
  
  if (calculatedPrice !== totalPrice) {
    return res.status(400).json({ message: "Invalid price calculation" });
  }

  // Check for overlapping bookings
  const existingBooking = await Booking.findOne({
    farmhouse: farmhouseId,
    status: { $in: ["pending", "confirmed"] },
    $or: [
      {
        checkIn: { $lt: checkOutDate },
        checkOut: { $gt: checkInDate }
      }
    ]
  });

  if (existingBooking) {
    return res.status(400).json({ message: "Farmhouse is not available for the selected dates" });
  }

  // Create booking
  const booking = await Booking.create({
    farmhouse: farmhouseId,
    user: req.session.userId,
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests,
    totalDays: actualDaysDiff,
    totalPrice: calculatedPrice,
    status: "confirmed"
  });

  // Populate farmhouse and user details
  await booking.populate('farmhouse', 'name location price');
  await booking.populate('user', 'name email phone');

  res.status(201).json({
    message: "Farmhouse booked successfully!",
    booking: {
      _id: booking._id,
      farmhouse: booking.farmhouse,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guests: booking.guests,
      totalDays: booking.totalDays,
      totalPrice: booking.totalPrice,
      status: booking.status
    }
  });
});

export const getUserBookings = TryCatch(async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const bookings = await Booking.find({ user: req.session.userId })
    .populate('farmhouse', 'name location price image')
    .sort({ createdAt: -1 });

  res.status(200).json({ bookings });
});

export const getFarmhouseBookings = TryCatch(async (req, res) => {
  const { farmhouseId } = req.params;

  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  // Verify user owns the farmhouse or is admin
  const farmhouse = await Farmhouse.findById(farmhouseId);
  if (!farmhouse) {
    return res.status(404).json({ message: "Farmhouse not found" });
  }

  if (farmhouse.owner.toString() !== req.session.userId && req.session.userRole !== 'admin') {
    return res.status(403).json({ message: "Not authorized" });
  }

  const bookings = await Booking.find({ farmhouse: farmhouseId })
    .populate('user', 'name email phone')
    .sort({ checkIn: 1 });

  res.status(200).json({ bookings });
});

// NEW: Get all bookings for owner's farmhouses
export const getOwnerBookings = TryCatch(async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  // Find all farmhouses owned by the user
  const ownedFarmhouses = await Farmhouse.find({ owner: req.session.userId });
  
  if (ownedFarmhouses.length === 0) {
    return res.status(200).json({ 
      success: true, 
      bookings: [],
      message: "No farmhouses found for this owner" 
    });
  }

  const farmhouseIds = ownedFarmhouses.map(fh => fh._id);

  // Find all bookings for these farmhouses
  const bookings = await Booking.find({ 
    farmhouse: { $in: farmhouseIds } 
  })
    .populate('farmhouse', 'name location price image address')
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 });

  // Add full image URLs
  const bookingsWithFullUrls = bookings.map(booking => {
    const bookingObj = booking.toObject();
    if (bookingObj.farmhouse && bookingObj.farmhouse.image && !bookingObj.farmhouse.image.startsWith('http')) {
      bookingObj.farmhouse.image = `${req.protocol}://${req.get('host')}${bookingObj.farmhouse.image}`;
    }
    return bookingObj;
  });

  res.status(200).json({ 
    success: true, 
    bookings: bookingsWithFullUrls,
    totalFarmhouses: ownedFarmhouses.length
  });
});

export const updateBookingStatus = TryCatch(async (req, res) => {
  const { bookingId } = req.params;
  const { status } = req.body;
  if (!req.session.userId) return res.status(401).json({ message: "Not authenticated" });
  const booking = await Booking.findById(bookingId).populate("farmhouse");
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (booking.farmhouse.owner.toString() !== req.session.userId && req.session.userRole !== "admin") {
    return res.status(403).json({ message: "Not authorized" });
  }
  booking.status = status;
  await booking.save();
  res.status(200).json({ success: true, message: "Updated", booking });
});
