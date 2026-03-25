import { Farmhouse } from "../models/Farmhouse.js";
import { User } from "../models/User.js";
import TryCatch from "../utils/tryCatch.js";

export const getAdminStats = TryCatch(async (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }

  try {
    const totalFarmhouses = await Farmhouse.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalOwners = await User.countDocuments({ role: 'owner' });

    res.status(200).json({
      success: true,
      stats: {
        totalFarmhouses,
        totalUsers,
        totalOwners
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching statistics",
      error: error.message
    });
  }
});

// Get all farmhouses with details
export const getAllFarmhouses = TryCatch(async (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }

  try {
    const farmhouses = await Farmhouse.find()
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });

    // Convert image paths to full URLs
    const farmhousesWithFullUrls = farmhouses.map(farmhouse => {
      const farmhouseObj = farmhouse.toObject();
      if (farmhouseObj.image && !farmhouseObj.image.startsWith('http')) {
        farmhouseObj.image = `${req.protocol}://${req.get('host')}${farmhouseObj.image}`;
      }
      return farmhouseObj;
    });

    res.status(200).json({
      success: true,
      farmhouses: farmhousesWithFullUrls
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching farmhouses",
      error: error.message
    });
  }
});

// Get all users
export const getAllUsers = TryCatch(async (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }

  try {
    const users = await User.find({ role: 'user' })
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching users",
      error: error.message
    });
  }
});

// Get all owners
export const getAllOwners = TryCatch(async (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }

  try {
    const owners = await User.find({ role: 'owner' })
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      owners
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching owners",
      error: error.message
    });
  }
});

// Delete user
export const deleteUser = TryCatch(async (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }

  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // If user is an owner, delete their farmhouses first
    if (user.role === 'owner') {
      await Farmhouse.deleteMany({ owner: userId });
    }

    // Delete the user
    await User.findByIdAndDelete(userId);

    res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting user",
      error: error.message
    });
  }
});

// Delete owner
export const deleteOwner = TryCatch(async (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }

  try {
    const { ownerId } = req.params;
    
    const owner = await User.findById(ownerId);
    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found"
      });
    }

    // Delete all farmhouses owned by this owner
    await Farmhouse.deleteMany({ owner: ownerId });

    // Delete the owner
    await User.findByIdAndDelete(ownerId);

    res.status(200).json({
      success: true,
      message: "Owner and their farmhouses deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting owner",
      error: error.message
    });
  }
});