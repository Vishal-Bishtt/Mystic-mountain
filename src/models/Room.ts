import mongoose, { Schema, Document, model, models } from "mongoose";

export interface IRoom extends Document {
  name: string;
  slug: string;
  type: "deluxe" | "suite" | "villa" | "penthouse";
  description: string;
  summary: string;
  images: string[]; // Cloudinary URLs
  pricePerNight: number;
  capacity: number; // max guests
  size: number; // sq ft
  bedType: string;
  amenities: string[];
  featured: boolean;
  status: "available" | "occupied" | "maintenance";
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema = new Schema<IRoom>(
  {
    name: {
      type: String,
      required: [true, "Room name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Room slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["deluxe", "suite", "villa", "penthouse"],
      required: true,
      default: "deluxe",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    summary: {
      type: String,
      required: [true, "Summary is required"],
    },
    images: {
      type: [String],
      default: [],
    },
    pricePerNight: {
      type: Number,
      required: [true, "Price per night is required"],
      min: [0, "Price cannot be negative"],
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be at least 1 guest"],
    },
    size: {
      type: Number,
      required: [true, "Room size is required"],
    },
    bedType: {
      type: String,
      required: [true, "Bed type is required"],
    },
    amenities: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["available", "occupied", "maintenance"],
      default: "available",
    },
  },
  {
    timestamps: true,
  }
);

const Room = models.Room || model<IRoom>("Room", RoomSchema);

export default Room;
