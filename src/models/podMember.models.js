import mongoose from "mongoose";

const podMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    podId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pod",
      required: true,
    },
    role: {
      type: String,
      required: true,
      enum: ["ADMIN"],
      default: "ADMIN",
    },
    status: {
      type: String,
      required: true,
      enum: ["PENDING", "ACTIVE", "SUSPENDED", "REVOKED"],
      default: "PENDING",
    },
  },
  {
    timestamps: true,
  }
);

export const PodMember = mongoose.model("PodMember", podMemberSchema);
