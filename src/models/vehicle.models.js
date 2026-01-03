import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    podId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pod",
      required: true,
    },
    registNo: {
      type: String,
      trim: true,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["car", "bike", "scooty", "scooter", "bicycle"],
    },
    noOfSeats: {
      type: Number,
      required: true,
    },
    transmission: {
      type: String,
      required: true,
      enum: ["automatic", "manual"],
    },
    brand: {
      type: String,
      required: true,
    },
    fuelType: {
      type: String,
      required: true,
      enum: ["petrol", "diesel", "CNG", "electric"],
    },
    modelYear: {
      type: Number,
      required: true,
      default: () => new Date().getFullYear(),
    },
    papers: {
      type: String,
      required: true,
    },
    chargesPerHour: {
      type: Number,
      required: true,
      default: 0,
    },
    maxRentTime: {
      type: Number,
      required: true,
      default: 12,
    },
    images: {
      type: [String],
      validate: {
        validator: function (arr) {
          return arr.length > 0;
        },
        message: "At least one image is required",
      },
    },
    features: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Feature",
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Vehicle = mongoose.model("Vehicle", vehicleSchema);
