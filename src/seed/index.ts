import { connectToDatabase } from "../lib/db";
import mongoose from "mongoose";
import { seedUsers } from "./users";
import { seedRooms } from "./rooms";
import { seedGallery } from "./gallery";
import { seedBookingsAndPayments } from "./bookings";

// Import all models to ensure schemas are registered properly
import User from "../models/User";
import Room from "../models/Room";
import Booking from "../models/Booking";
import Payment from "../models/Payment";
import RoomLock from "../models/RoomLock";
import Gallery from "../models/Gallery";
import BookingAuditLog from "../models/BookingAuditLog";

async function runSeeder() {
  const isReset = process.argv.includes("--reset");

  try {
    console.log("Connecting to database...");
    await connectToDatabase();

    const dbName = mongoose.connection.db?.databaseName;
    console.log(`Successfully connected. Active Database Name: ${dbName}`);

    if (isReset) {
      console.log("Reset flag detected. Purging existing collections...");
      
      const purgeCollections = [
        User.deleteMany({}),
        Room.deleteMany({}),
        Booking.deleteMany({}),
        Payment.deleteMany({}),
        RoomLock.deleteMany({}),
        Gallery.deleteMany({}),
        BookingAuditLog.deleteMany({}),
      ];

      await Promise.all(purgeCollections);
      console.log("All collections successfully purged.");
    }

    // 1. Seed Users
    const seededUsers = await seedUsers();
    console.log(`Seeded ${seededUsers.length} user profiles.`);

    // 2. Seed Rooms
    const seededRooms = await seedRooms();
    console.log(`Seeded ${seededRooms.length} room layouts.`);

    // 3. Seed Gallery
    const seededGallery = await seedGallery();
    console.log(`Seeded ${seededGallery.length} gallery image files.`);

    // 4. Seed Bookings and Payments
    await seedBookingsAndPayments(seededUsers, seededRooms);

    console.log("Database seeding finished successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Database seeding encountered a critical failure:", error);
    process.exit(1);
  }
}

runSeeder();
