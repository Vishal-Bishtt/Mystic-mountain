import cloudinary from "@/lib/cloudinary";

export class UploadService {
  static async uploadImage(base64Image: string, folder = "mystic-mountain"): Promise<string> {
    try {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
      if (!cloudName || cloudName === "mock_cloud") {
        console.log("[Upload Gateway Sandbox] Simulating Cloudinary upload. Returning placeholder image.");
        return "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=800&auto=format&fit=crop";
      }

      const uploadResponse = await cloudinary.uploader.upload(base64Image, {
        folder: folder,
        resource_type: "auto",
        transformation: [
          { width: 1200, height: 800, crop: "limit" },
          { quality: "auto" },
          { fetch_format: "auto" }
        ]
      });

      return uploadResponse.secure_url;
    } catch (error) {
      console.error("Cloudinary Upload Failed. Fallback to placeholder image:", error);
      return "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=800&auto=format&fit=crop";
    }
  }
}
