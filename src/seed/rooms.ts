import Room from "../models/Room";
import { ROOM_CATALOG } from "../config/rooms";

export const seedRooms = async () => {
  console.log("Seeding rooms...");

  const seededRooms = [];
  for (const roomData of ROOM_CATALOG) {
    let room = await Room.findById(roomData._id);
    if (!room) {
      room = await Room.findOne({ slug: roomData.slug });
    }

    if (!room) {
      room = await Room.create(roomData);
      console.log(`Created room: ${roomData.name}`);
    } else {
      // Update existing room to ensure properties are aligned
      room.set(roomData);
      await room.save();
      console.log(`Updated room: ${roomData.name}`);
    }
    seededRooms.push(room);
  }

  return seededRooms;
};
