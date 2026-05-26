import User from "../models/User";
import bcrypt from "bcryptjs";

export const seedUsers = async () => {
  console.log("Seeding users...");

  const adminPassword = await bcrypt.hash("luxuryadmin123", 10);
  const guestPassword = await bcrypt.hash("luxuryguest123", 10);
  const userPassword = await bcrypt.hash("luxuryuser123", 10);

  const usersData = [
    {
      name: "Mystic Admin",
      email: "admin@mysticmountain.com",
      password: adminPassword,
      role: "admin" as const,
    },
    {
      name: "Valued Guest",
      email: "guest@mysticmountain.com",
      password: guestPassword,
      role: "guest" as const,
    },
    {
      name: "Samantha Reed",
      email: "samantha@example.com",
      password: userPassword,
      role: "user" as const,
    },
    {
      name: "Marcus Vance",
      email: "marcus@example.com",
      password: userPassword,
      role: "user" as const,
    },
  ];

  const seededUsers = [];
  for (const userData of usersData) {
    // Avoid duplicates by checking email
    let user = await User.findOne({ email: userData.email });
    if (!user) {
      user = await User.create(userData);
      console.log(`Created user: ${userData.email}`);
    } else {
      console.log(`User already exists: ${userData.email}`);
    }
    seededUsers.push(user);
  }

  return seededUsers;
};
