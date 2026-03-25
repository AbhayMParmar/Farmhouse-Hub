import mongoose from "mongoose";

const schema = new mongoose.Schema({
    farmhouse: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Farmhouse',
        required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    checkIn: {
        type: Date,
        required: true,
    },
    checkOut: {
        type: Date,
        required: true,
    },
    guests: {
        type: Number,
        required: true,
        min: 1,
    },
    totalDays: {
        type: Number,
        required: true,
        min: 1,
    },
    totalPrice: {
        type: Number,
        required: true,
        min: 0,
    },
    status: {
        type: String,
        enum: ["pending", "confirmed", "cancelled", "completed"],
        default: "pending",
    },
}, {
    timestamps: true,
});

export const Booking = mongoose.model("Booking", schema);