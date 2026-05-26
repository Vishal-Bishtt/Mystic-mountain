import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { UploadService } from "@/services/UploadService";
import Gallery from "@/models/Gallery";
import { connectToDatabase } from "@/lib/db";
import { successResponse, errorResponse } from "@/utils/api-response";

// GET /api/gallery
export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    
    const query: Record<string, string> = {};
    if (category && category !== "all") {
      query.category = category;
    }

    const items = await Gallery.find(query).sort({ createdAt: -1 });
    return successResponse(items, "Gallery items fetched successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("GET Gallery Error:", err);
    return errorResponse(err.message || "Failed to fetch gallery items", 500);
  }
}

// POST /api/gallery
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "admin") {
      return errorResponse("Unauthorized. Administrative credentials required.", 401);
    }

    const body = await req.json();
    const { image, title, category } = body;

    if (!image || !category) {
      return errorResponse("Image file and category are required", 400);
    }

    let imageUrl = image;
    if (image.startsWith("data:image")) {
      imageUrl = await UploadService.uploadImage(image, "mystic-gallery");
    }

    await connectToDatabase();
    const galleryItem = await Gallery.create({
      image: imageUrl,
      title: title || "",
      category: category.toLowerCase().trim(),
    });

    return successResponse(galleryItem, "Gallery item uploaded successfully", 201);
  } catch (error: unknown) {
    const err = error as Error;
    console.error("POST Gallery Error:", err);
    return errorResponse(err.message || "Failed to upload gallery item", 500);
  }
}

// DELETE /api/gallery
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "admin") {
      return errorResponse("Unauthorized. Administrative credentials required.", 401);
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return errorResponse("Gallery item ID is required", 400);
    }

    await connectToDatabase();
    const deletedItem = await Gallery.findByIdAndDelete(id);
    if (!deletedItem) {
      return errorResponse("Gallery item not found", 404);
    }

    return successResponse(deletedItem, "Gallery item deleted successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("DELETE Gallery Error:", err);
    return errorResponse(err.message || "Failed to delete gallery item", 500);
  }
}
