import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import User, { IUser } from "@/models/User";

export class UserService {
  static async registerUser(data: Partial<IUser>) {
    await connectToDatabase();
    
    const email = String(data.email).toLowerCase().trim();
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error("Email address already registered");
    }

    const hashedPassword = data.password ? await bcrypt.hash(data.password, 10) : undefined;

    const user = await User.create({
      name: data.name,
      email: email,
      password: hashedPassword,
      role: data.role || "user",
      image: data.image || "",
    });

    return user;
  }

  static async getUserProfile(id: string) {
    await connectToDatabase();
    const user = await User.findById(id).select("-password");
    if (!user) {
      throw new Error("User profile not found");
    }
    return user;
  }

  static async updateUserProfile(id: string, updates: Partial<IUser>) {
    await connectToDatabase();
    
    const user = await User.findById(id);
    if (!user) {
      throw new Error("User not found");
    }

    if (updates.name) user.name = updates.name;
    if (updates.image) user.image = updates.image;
    
    if (updates.email) {
      const email = String(updates.email).toLowerCase().trim();
      if (email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
          throw new Error("Email address already in use by another account");
        }
        user.email = email;
      }
    }

    if (updates.password && updates.password.trim() !== "") {
      user.password = await bcrypt.hash(updates.password, 10);
    }

    await user.save();
    return user;
  }

  static async getAllUsers() {
    await connectToDatabase();
    return User.find({}).select("-password").sort({ createdAt: -1 });
  }

  static async deleteUser(id: string) {
    await connectToDatabase();
    const result = await User.findByIdAndDelete(id);
    if (!result) {
      throw new Error("User not found");
    }
    return true;
  }
}
