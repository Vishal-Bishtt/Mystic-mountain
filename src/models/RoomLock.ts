import mongoose, { Schema, Document, model, models } from "mongoose";

export interface IRoomLock extends Document {
  room: mongoose.Types.ObjectId;
  date: Date;
  booking: mongoose.Types.ObjectId;
  createdAt: Date;
}

const RoomLockSchema = new Schema<IRoomLock>(
  {
    room: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    booking: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

// Enforce unique index on room and date combination to guarantee atomicity
RoomLockSchema.index({ room: 1, date: 1 }, { unique: true });

const RoomLock = models.RoomLock || model<IRoomLock>("RoomLock", RoomLockSchema);
export default RoomLock;
