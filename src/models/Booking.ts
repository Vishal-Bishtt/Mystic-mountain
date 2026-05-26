import mongoose, { Schema, Document, model, models, Types } from "mongoose";

export interface IBooking extends Document {
  user?: Types.ObjectId;
  room: Types.ObjectId;
  checkIn: Date;
  checkOut: Date;
  guests: {
    adults: number;
    children: number;
  };
  totalPrice: number;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  specialRequests?: string;
  paymentId?: Types.ObjectId;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    guestName: {
      type: String,
      required: false,
    },
    guestEmail: {
      type: String,
      required: false,
      lowercase: true,
      trim: true,
    },
    guestPhone: {
      type: String,
      required: false,
    },
    room: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "Room reference is required"],
    },
    checkIn: {
      type: Date,
      required: [true, "Check-in date is required"],
    },
    checkOut: {
      type: Date,
      required: [true, "Check-out date is required"],
    },
    guests: {
      adults: {
        type: Number,
        required: true,
        min: [1, "At least 1 adult is required"],
      },
      children: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, "Total price cannot be negative"],
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
    specialRequests: {
      type: String,
      default: "",
    },
    paymentId: {
      type: Schema.Types.ObjectId,
      ref: "Payment",
    },
  },
  {
    timestamps: true,
  }
);

// Define indexes for high-concurrency performance optimization
BookingSchema.index({ user: 1 });
BookingSchema.index({ status: 1 });
BookingSchema.index({ guestEmail: 1 });
BookingSchema.index({ room: 1, checkIn: 1, checkOut: 1 });
BookingSchema.index({ createdAt: -1 });

const Booking = models.Booking || model<IBooking>("Booking", BookingSchema);

export default Booking;
