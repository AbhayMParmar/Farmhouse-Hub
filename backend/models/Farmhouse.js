// models/Farmhouse.js
import mongoose from 'mongoose';

const farmhouseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  rooms: {
    type: Number,
    required: true
  },
  amenities: [{
    type: String
  }],
  image: {
    type: String
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    default: 4.8
  }
}, {
  timestamps: true
});

export const Farmhouse = mongoose.model('Farmhouse', farmhouseSchema);