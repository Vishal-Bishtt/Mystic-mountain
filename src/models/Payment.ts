import mongoose, { Schema, Document, model, models, Types } from "mongoose";

export interface IPayment extends Document {
  user?: Types.ObjectId;
  booking: Types.ObjectId;
  amount: number;
  currency: string;
  status: "pending" | "captured" | "failed" | "refunded";
  provider: "razorpay" | "manual";
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  razorpaySignature?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    booking: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Booking reference is required"],
    },
    amount: {
      type: Number,
      required: true,
      min: [0, "Amount cannot be negative"],
    },
    currency: {
      type: String,
      default: "INR",
    },
    status: {
      type: String,
      enum: ["pending", "captured", "failed", "refunded"],
      default: "pending",
    },
    provider: {
      type: String,
      enum: ["razorpay", "manual"],
      default: "razorpay",
    },
    razorpayPaymentId: {
      type: String,
    },
    razorpayOrderId: {
      type: String,
    },
    razorpaySignature: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const Payment = models.Payment || model<IPayment>("Payment", PaymentSchema);

export default Payment;
