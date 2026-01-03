import mongoose from "mongoose";

const activeBookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    pickupPod: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pod",
      required: true
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    checkOutTime: {
      type: Date,
      default: Date.now(),
      required: true,
    },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
  },
  {
    timestamps: true,
  }
);

export const ActiveBooking = mongoose.model(
  "ActiveBooking",
  activeBookingSchema
);
