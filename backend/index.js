import express from 'express';
import dotenv from 'dotenv';
import dns from 'node:dns';

// Fix for queryTxt ETIMEOUT on some networks (like Windows/some ISPs)
// This forces Node to use Google DNS for SRV record resolution
dns.setServers(['8.8.8.8', '8.8.4.4']);

import connectDB from './database/db.js';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const app = express();

// Get directory name for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173', // Match your frontend origin
  credentials: true,
}));
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secure-secret-key',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI, dbName: 'Farmhouse_Rental' }),
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    httpOnly: true,
    sameSite: 'lax'
  }
}));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

const port = process.env.PORT || 5000;

// Routes
import userRoutes from './routes/userRoutes.js';
import farmhouseRoutes from './routes/farmhouseRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import adminRoutes from './routes/adminRoutes.js'; // Added admin routes

app.use('/api/user', userRoutes);
app.use('/api/farmhouse', farmhouseRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/admin', adminRoutes); // Added admin routes

// Basic route
app.get('/', (req, res) => {
  res.send('Farmhouse Booking API is running');
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
  connectDB();
});