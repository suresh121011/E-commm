import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },

  amount: {
    type: Number,
    required: true,
  },

  paymentMethod: {
    type: String,
    enum: ["Card", "UPI", "NetBanking", "COD"],
    default: "Card",
  },
  status: {
    type: String,
    enum: ["Pending", "Paid", "Failed"],
    default: "Paid",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
export const Order = mongoose.model("Order", orderSchema);
