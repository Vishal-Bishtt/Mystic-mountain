import cloudinary from "@/lib/cloudinary";

export class UploadService {
  static async uploadImage(base64Image: string, folder = "mystic-mountain"): Promise<string> {
    try {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
      const apiKey = process.env.CLOUDINARY_API_KEY;
      const apiSecret = process.env.CLOUDINARY_API_SECRET;
      if (!cloudName || !apiKey || !apiSecret) {
        throw new Error("Cloudinary configuration is missing.");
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
      console.error("Cloudinary upload failed:", error);
      throw error;
    }
  }
}
