import { connectToDatabase } from "../lib/db";
import Room from "../models/Room";
import User from "../models/User";
import { ROOM_CATALOG } from "../config/rooms";
import bcrypt from "bcryptjs";

const initialRooms = ROOM_CATALOG;

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI environment variable is missing");
    process.exit(1);
  }

  try {
    console.log("Connecting to database for seeding process...");
    await connectToDatabase();

    // Clear old catalog
    await Room.deleteMany({});
    console.log("Cleared old rooms catalog records successfully.");

    const insertedRooms = await Room.insertMany(initialRooms);
    console.log(`Successfully seeded ${insertedRooms.length} luxury suites!`);

    // Seed default administrative and guest profiles
    await User.deleteMany({ email: { $in: ["admin@mysticmountain.com", "guest@mysticmountain.com"] } });
    
    const adminSeedPassword = process.env.SEED_ADMIN_PASSWORD;
    const guestSeedPassword = process.env.SEED_GUEST_PASSWORD;

    if (!adminSeedPassword || !guestSeedPassword) {
      throw new Error("Missing seed user passwords. Set SEED_ADMIN_PASSWORD and SEED_GUEST_PASSWORD.");
    }

    const adminPassword = await bcrypt.hash(adminSeedPassword, 10);
    const guestPassword = await bcrypt.hash(guestSeedPassword, 10);

    await User.create([
      {
        name: "Mystic Admin",
        email: "admin@mysticmountain.com",
        password: adminPassword,
        role: "admin",
      },
      {
        name: "Valued Guest",
        email: "guest@mysticmountain.com",
        password: guestPassword,
        role: "guest",
      }
    ]);
    console.log("Successfully seeded admin and guest accounts.");

    process.exit(0);
  } catch (error) {
    console.error("Seeding transaction failure occurred:", error);
    process.exit(1);
  }
}

seed();
