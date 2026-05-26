import User from "../models/User";
import bcrypt from "bcryptjs";

export const seedUsers = async () => {
  console.log("Seeding users...");

  const adminSeedPassword = process.env.SEED_ADMIN_PASSWORD;
  const guestSeedPassword = process.env.SEED_GUEST_PASSWORD;
  const userSeedPassword = process.env.SEED_USER_PASSWORD;

  if (!adminSeedPassword || !guestSeedPassword || !userSeedPassword) {
    throw new Error("Missing seed user passwords. Set SEED_ADMIN_PASSWORD, SEED_GUEST_PASSWORD, and SEED_USER_PASSWORD.");
  }

  const adminPassword = await bcrypt.hash(adminSeedPassword, 10);
  const guestPassword = await bcrypt.hash(guestSeedPassword, 10);
  const userPassword = await bcrypt.hash(userSeedPassword, 10);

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
