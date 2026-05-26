import { MetadataRoute } from "next";
import { connectToDatabase } from "@/lib/db";
import Room from "@/models/Room";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXTAUTH_URL || "https://mysticmountain.resort";

  const staticPaths = [
    "",
    "/about",
    "/contact",
    "/gallery",
    "/experiences",
    "/stay",
    "/stay/retrieve",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  let dynamicPaths: MetadataRoute.Sitemap = [];
  try {
    await connectToDatabase();
    const rooms = await Room.find({ status: "available" }).select("_id updatedAt");
    dynamicPaths = rooms.map((room) => ({
      url: `${baseUrl}/stay/${room._id}`,
      lastModified: room.updatedAt || new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch (error) {
    console.error("Failed to compile dynamic sitemap room routes:", error);
  }

  return [...staticPaths, ...dynamicPaths];
}
