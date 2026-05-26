import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import Room, { IRoom } from "@/models/Room";

export class RoomService {
  static async getAllRooms(filters: {
    type?: string;
    status?: string;
    minPrice?: number;
    maxPrice?: number;
  } = {}) {
    await connectToDatabase();
    
    const query: {
      type?: string;
      status?: string;
      pricePerNight?: {
        $gte?: number;
        $lte?: number;
      };
    } = {};
    
    if (filters.type && filters.type !== "all") {
      query.type = filters.type;
    }
    
    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.pricePerNight = {};
      if (filters.minPrice !== undefined) query.pricePerNight.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) query.pricePerNight.$lte = filters.maxPrice;
    }

    return Room.find(query).sort({ pricePerNight: 1 });
  }

  static async getFeaturedRooms() {
    await connectToDatabase();
    return Room.find({ featured: true, status: "available" }).limit(3);
  }

  static async getRoomById(id: string) {
    await connectToDatabase();
    const room = await Room.findById(id);
    if (!room) {
      throw new Error("Room not found");
    }
    return room;
  }

  static async getRoomBySlug(slug: string) {
    await connectToDatabase();
    const room = await Room.findOne({ slug });
    if (!room) {
      throw new Error("Room not found");
    }
    return room;
  }

  static async createRoom(data: Partial<IRoom>) {
    await connectToDatabase();
    
    const slug = String(data.name)
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const slugExists = await Room.findOne({ slug });
    if (slugExists) {
      throw new Error("A room with a similar name or slug already exists");
    }

    return Room.create({
      ...data,
      slug,
    });
  }

  static async updateRoom(id: string, updates: Partial<IRoom>) {
    await connectToDatabase();
    
    if (updates.name) {
      const slug = String(updates.name)
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
        
      const slugExists = await Room.findOne({ slug, _id: { $ne: id } });
      if (slugExists) {
        throw new Error("A room with a similar name or slug already exists");
      }
      updates.slug = slug;
    }

    const room = await Room.findByIdAndUpdate(id, updates, { new: true });
    if (!room) {
      throw new Error("Room not found");
    }
    return room;
  }

  static async deleteRoom(id: string) {
    await connectToDatabase();
    const result = await Room.findByIdAndDelete(id);
    if (!result) {
      throw new Error("Room not found");
    }
    return true;
  }
}
