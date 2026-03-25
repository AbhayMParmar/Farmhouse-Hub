// controllers/farmhouseControllers.js
import { Farmhouse } from "../models/Farmhouse.js";
import TryCatch from "../utils/tryCatch.js";
import fs from 'fs';
import path from 'path';

export const addFarmhouse = TryCatch(async (req, res) => {
  const { name, location, description, rooms, price, amenities } = req.body;
  
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  let imagePath = null;
  if (req.file) {
    // Store relative path instead of full URL for flexibility
    imagePath = `/uploads/${req.file.filename}`;
  }

  // Convert amenities string to array
  const amenitiesArray = amenities ? amenities.split(',').map(item => item.trim()) : [];

  const farmhouse = await Farmhouse.create({
    name,
    location,
    description,
    rooms: parseInt(rooms),
    price: parseFloat(price),
    amenities: amenitiesArray,
    image: imagePath,
    owner: req.session.userId
  });

  // Populate owner details and convert to full URL for response
  await farmhouse.populate('owner', 'name email phone');
  
  const farmhouseResponse = farmhouse.toObject();
  if (farmhouseResponse.image && !farmhouseResponse.image.startsWith('http')) {
    farmhouseResponse.image = `${req.protocol}://${req.get('host')}${farmhouseResponse.image}`;
  }

  res.status(201).json({
    message: "Farmhouse added successfully",
    farmhouse: farmhouseResponse
  });
});

export const getFarmhouses = TryCatch(async (req, res) => {
  const farmhouses = await Farmhouse.find().populate('owner', 'name email phone');
  
  // Convert to plain objects and ensure image URLs are complete
  const farmhousesWithFullUrls = farmhouses.map(farmhouse => {
    const farmhouseObj = farmhouse.toObject();
    if (farmhouseObj.image && !farmhouseObj.image.startsWith('http')) {
      farmhouseObj.image = `${req.protocol}://${req.get('host')}${farmhouseObj.image}`;
    }
    return farmhouseObj;
  });
  
  res.status(200).json({ farmhouses: farmhousesWithFullUrls });
});

export const getFarmhouseById = TryCatch(async (req, res) => {
  const { id } = req.params;
  const farmhouse = await Farmhouse.findById(id).populate('owner', 'name email phone');
  
  if (!farmhouse) {
    return res.status(404).json({ message: "Farmhouse not found" });
  }
  
  // Convert to plain object and ensure image URL is complete
  const farmhouseObj = farmhouse.toObject();
  if (farmhouseObj.image && !farmhouseObj.image.startsWith('http')) {
    farmhouseObj.image = `${req.protocol}://${req.get('host')}${farmhouseObj.image}`;
  }
  
  res.status(200).json({ farmhouse: farmhouseObj });
});

export const getMyFarmhouses = TryCatch(async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const farmhouses = await Farmhouse.find({ owner: req.session.userId }).populate('owner', 'name email phone');
  
  // Convert to plain objects and ensure image URLs are complete
  const farmhousesWithFullUrls = farmhouses.map(farmhouse => {
    const farmhouseObj = farmhouse.toObject();
    if (farmhouseObj.image && !farmhouseObj.image.startsWith('http')) {
      farmhouseObj.image = `${req.protocol}://${req.get('host')}${farmhouseObj.image}`;
    }
    return farmhouseObj;
  });
  
  res.status(200).json({ farmhouses: farmhousesWithFullUrls });
});

// UPDATE Farmhouse - NEW FUNCTION
export const updateFarmhouse = TryCatch(async (req, res) => {
  const { id } = req.params;
  const { name, location, description, rooms, price, amenities, phone } = req.body;

  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  // Find the farmhouse first
  const farmhouse = await Farmhouse.findById(id);
  if (!farmhouse) {
    return res.status(404).json({ message: "Farmhouse not found" });
  }

  // Check if the logged-in user owns this farmhouse
  if (farmhouse.owner.toString() !== req.session.userId) {
    return res.status(403).json({ message: "You are not authorized to update this farmhouse" });
  }

  // Parse amenities if it's a string
  let amenitiesArray = [];
  if (amenities) {
    if (typeof amenities === 'string') {
      amenitiesArray = amenities.split(',').map(item => item.trim()).filter(item => item);
    } else if (Array.isArray(amenities)) {
      amenitiesArray = amenities;
    }
  }

  // Prepare update data
  const updateData = {
    name,
    location,
    description,
    rooms: parseInt(rooms),
    price: parseFloat(price),
    amenities: amenitiesArray
  };

  // Handle image update if new image is provided
  if (req.file) {
    // Delete old image if exists
    if (farmhouse.image && farmhouse.image.startsWith('/uploads/')) {
      const oldImagePath = path.join(process.cwd(), farmhouse.image);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }
    updateData.image = `/uploads/${req.file.filename}`;
  }

  // Update farmhouse
  const updatedFarmhouse = await Farmhouse.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate('owner', 'name email phone');

  // Convert to plain object and ensure image URL is complete
  const farmhouseResponse = updatedFarmhouse.toObject();
  if (farmhouseResponse.image && !farmhouseResponse.image.startsWith('http')) {
    farmhouseResponse.image = `${req.protocol}://${req.get('host')}${farmhouseResponse.image}`;
  }

  res.status(200).json({
    message: "Farmhouse updated successfully",
    farmhouse: farmhouseResponse
  });
});

// DELETE Farmhouse - NEW FUNCTION
export const deleteFarmhouse = TryCatch(async (req, res) => {
  const { id } = req.params;

  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  // Find the farmhouse first
  const farmhouse = await Farmhouse.findById(id);
  if (!farmhouse) {
    return res.status(404).json({ message: "Farmhouse not found" });
  }

  // Check if the logged-in user owns this farmhouse
  if (farmhouse.owner.toString() !== req.session.userId) {
    return res.status(403).json({ message: "You are not authorized to delete this farmhouse" });
  }

  // Delete associated image file if exists
  if (farmhouse.image && farmhouse.image.startsWith('/uploads/')) {
    const imagePath = path.join(process.cwd(), farmhouse.image);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }

  // Delete farmhouse from database
  await Farmhouse.findByIdAndDelete(id);

  res.status(200).json({
    message: "Farmhouse deleted successfully"
  });
});

// Get owner's farmhouses (keep this for backward compatibility)
export const getOwnerFarmhouses = TryCatch(async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const farmhouses = await Farmhouse.find({ owner: req.session.userId })
    .populate('owner', 'name email phone')
    .sort({ createdAt: -1 });

  res.status(200).json({ farmhouses });
});