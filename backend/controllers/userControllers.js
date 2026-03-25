import { User } from "../models/User.js";
import TryCatch from "../utils/tryCatch.js";
import bcrypt from "bcrypt";

// Default admin credentials (should be in environment variables)
const DEFAULT_ADMIN_EMAIL = process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com';
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';

export const registerUser = TryCatch(async (req, res) => {
  const { name, email, phone, password, role = 'user' } = req.body;

  if (role === 'admin') {
    return res.status(403).json({
      message: "Cannot register as admin",
    });
  }

  let user = await User.findOne({ email });
  if (user) {
    return res.status(400).json({
      message: "User Already Exists",
    });
  }

  const hashPassword = await bcrypt.hash(password, 10);
  user = await User.create({
    name,
    email,
    phone,
    password: hashPassword,
    role,
  });

  res.status(201).json({
    message: "Registration successful. Please login.",
  });
});

export const loginUser = TryCatch(async (req, res) => {
  const { email, password } = req.body;

  // Check for default admin credentials first
  if (email === DEFAULT_ADMIN_EMAIL && password === DEFAULT_ADMIN_PASSWORD) {
    // Check if admin user exists in DB, if not create it
    let admin = await User.findOne({ email: DEFAULT_ADMIN_EMAIL });
    
    if (!admin) {
      const hashPassword = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
      admin = await User.create({
        name: 'Default Admin',
        email: DEFAULT_ADMIN_EMAIL,
        phone: '0000000000',
        password: hashPassword,
        role: 'admin',
      });
    }

    // Set session and return response
    req.session.userId = admin._id;
    req.session.userRole = admin.role;

    return res.status(200).json({
      user: { 
        name: admin.name, 
        email: admin.email, 
        phone: admin.phone,
        _id: admin._id,
        role: admin.role 
      },
      message: "Logged in successfully as default admin",
    });
  }

  // Proceed with normal login flow for non-default admin
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const comparePassword = await bcrypt.compare(password, user.password);
  if (!comparePassword) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  req.session.userId = user._id;
  req.session.userRole = user.role;

  res.status(200).json({
    user: { 
      name: user.name, 
      email: user.email, 
      phone: user.phone,
      _id: user._id,
      role: user.role 
    },
    message: "Logged in successfully",
  });
});

// ... rest of the file remains exactly the same ...

export const myProfile = TryCatch(async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const user = await User.findById(req.session.userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json({ 
    name: user.name, 
    email: user.email, 
    phone: user.phone,
    _id: user._id,
    role: user.role 
  });
});

export const logoutUser = TryCatch(async (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: "Logout failed" });
    }
    res.json({ message: "Logged Out Successfully" });
  });
});

export const createAdminUser = TryCatch(async (req, res) => {
  const { name, email, phone, password } = req.body;

  let admin = await User.findOne({ email });
  if (admin) {
    return res.status(400).json({
      message: "User Already Exists",
    });
  }

  const hashPassword = await bcrypt.hash(password, 10);
  admin = await User.create({
    name,
    email,
    phone,
    password: hashPassword,
    role: 'admin',
  });

  res.status(201).json({
    user: { name: admin.name, email: admin.email, phone: admin.phone, _id: admin._id, role: admin.role },
    message: "Admin User Created Successfully",
  });
});

export const getDashboard = TryCatch(async (req, res) => {
  const user = await User.findById(req.session.userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({
    message: `Welcome to the dashboard, ${user.name}!`,
    user: {
      name: user.name,
      email: user.email,
      phone: user.phone,
      _id: user._id,
      role: user.role,
    },
  });
});