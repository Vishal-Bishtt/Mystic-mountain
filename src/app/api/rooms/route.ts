import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { roomSchema } from "@/validators";
import { RoomService } from "@/services/RoomService";
import { UploadService } from "@/services/UploadService";
import { successResponse, errorResponse } from "@/utils/api-response";
import { IRoom } from "@/models/Room";

// GET /api/rooms
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || undefined;
    const status = searchParams.get("status") || undefined;
    const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;

    const rooms = await RoomService.getAllRooms({ type, status, minPrice, maxPrice });
    return successResponse(rooms, "Rooms fetched successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("GET Rooms Error:", err);
    return errorResponse(err.message || "Failed to fetch rooms", 500);
  }
}

// POST /api/rooms
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "admin") {
      return errorResponse("Unauthorized. Administrative credentials required.", 401);
    }

    const body = await req.json();

    // Validate body schema
    const validationResult = roomSchema.safeParse(body);
    if (!validationResult.success) {
      return errorResponse("Validation error", 400, validationResult.error.flatten().fieldErrors);
    }

    const roomData = validationResult.data;

    // Process and upload base64 images if present
    const uploadedImages: string[] = [];
    if (roomData.images && roomData.images.length > 0) {
      for (const img of roomData.images) {
        if (img.startsWith("data:image")) {
          const url = await UploadService.uploadImage(img, "mystic-rooms");
          uploadedImages.push(url);
        } else {
          uploadedImages.push(img); // Keep existing URLs
        }
      }
    }
    roomData.images = uploadedImages;

    const room = await RoomService.createRoom(roomData as unknown as Partial<IRoom>);
    return successResponse(room, "Room created successfully", 201);
  } catch (error: unknown) {
    const err = error as Error;
    console.error("POST Room Error:", err);
    return errorResponse(err.message || "Failed to create room", 500);
  }
}
