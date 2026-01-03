import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    startTime: {
      type: Date,
      default: Date.now(),
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    charges: {
      type: Number,
      required: true,
    },
    paid: {
      type: Boolean,
      required: true,
    },
    pickupLocation: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    checkIn: {
      type: Boolean,
      required: true,
    },
    checkOut: {
      type: Boolean,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["prebooked", "active", "completed", "cancelled"],
      default: "prebooked",
    },
    healthReport: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.pre("save", async function (req, res, next) {
  if (this.status === "active" && !this.healthReport) {
    throw new ApiError(400, "Health report is required before booking starts");
  }
  next();
});

export const Booking = mongoose.model("Booking", bookingSchema);
