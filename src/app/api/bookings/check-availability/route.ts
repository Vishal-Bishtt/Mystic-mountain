import { NextRequest } from "next/server";
import { BookingService } from "@/services/BookingService";
import { successResponse, errorResponse } from "@/utils/api-response";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get("roomId");
    const checkIn = searchParams.get("checkIn");
    const checkOut = searchParams.get("checkOut");
    const excludeBookingId = searchParams.get("excludeBookingId") || undefined;

    if (!roomId || !checkIn || !checkOut) {
      return errorResponse("roomId, checkIn, and checkOut params are required", 400);
    }

    const available = await BookingService.checkAvailability(roomId, checkIn, checkOut, excludeBookingId);
    return successResponse({ available }, "Availability check completed");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Check Availability Error:", err);
    return errorResponse(err.message || "Failed to check availability", 500);
  }
}
