// routes/farmhouseRoutes.js
import express from 'express';
import { 
  addFarmhouse, 
  getFarmhouses, 
  getFarmhouseById, 
  getMyFarmhouses,
  updateFarmhouse,
  deleteFarmhouse
} from '../controllers/farmhouseControllers.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/';
    // Create uploads directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    // Check if file is an image
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

const router = express.Router();

// Routes
router.post('/add', upload.single('image'), addFarmhouse);
router.get('/', getFarmhouses);
router.get('/my-farmhouses', getMyFarmhouses);
router.get('/:id', getFarmhouseById);
router.put('/:id', upload.single('image'), updateFarmhouse); // ADDED: Update route
router.delete('/:id', deleteFarmhouse); // ADDED: Delete route

export default router;