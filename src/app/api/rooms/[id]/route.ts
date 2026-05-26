import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { RoomService } from "@/services/RoomService";
import { UploadService } from "@/services/UploadService";
import { successResponse, errorResponse } from "@/utils/api-response";
import { IRoom } from "@/models/Room";

// GET /api/rooms/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const room = await RoomService.getRoomById(id);
    return successResponse(room, "Room details fetched successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("GET Room Error:", err);
    return errorResponse(err.message || "Failed to fetch room details", 404);
  }
}

// PATCH /api/rooms/[id]
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session || session.user?.role !== "admin") {
      return errorResponse("Unauthorized. Administrative credentials required.", 401);
    }

    const body = await req.json();

    // Process and upload base64 images if present
    if (body.images && body.images.length > 0) {
      const uploadedImages: string[] = [];
      for (const img of body.images) {
        if (img.startsWith("data:image")) {
          const url = await UploadService.uploadImage(img, "mystic-rooms");
          uploadedImages.push(url);
        } else {
          uploadedImages.push(img);
        }
      }
      body.images = uploadedImages;
    }

    const room = await RoomService.updateRoom(id, body as Partial<IRoom>);
    return successResponse(room, "Room details updated successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("PATCH Room Error:", err);
    return errorResponse(err.message || "Failed to update room details", 500);
  }
}

// DELETE /api/rooms/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session || session.user?.role !== "admin") {
      return errorResponse("Unauthorized. Administrative credentials required.", 401);
    }

    await RoomService.deleteRoom(id);
    return successResponse(null, "Room deleted successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("DELETE Room Error:", err);
    return errorResponse(err.message || "Failed to delete room", 500);
  }
}
