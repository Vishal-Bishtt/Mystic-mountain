import mongoose, { Schema, Document, model, models } from "mongoose";

export interface IBookingAuditLog extends Document {
  booking: mongoose.Types.ObjectId;
  action: "CREATE" | "CONFIRM" | "CANCEL" | "EXPIRE" | "RECOVER";
  fromStatus: string;
  toStatus: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

const BookingAuditLogSchema = new Schema<IBookingAuditLog>(
  {
    booking: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    action: {
      type: String,
      enum: ["CREATE", "CONFIRM", "CANCEL", "EXPIRE", "RECOVER"],
      required: true,
    },
    fromStatus: {
      type: String,
      required: true,
    },
    toStatus: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      type: Map,
      of: Schema.Types.Mixed,
    },
  },
  { timestamps: false }
);

const BookingAuditLog = models.BookingAuditLog || model<IBookingAuditLog>("BookingAuditLog", BookingAuditLogSchema);
export default BookingAuditLog;
