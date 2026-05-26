import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { BookingService } from "@/services/BookingService";
import { successResponse, errorResponse } from "@/utils/api-response";

// GET /api/bookings/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    const booking = await BookingService.getBookingById(id);
    if (!booking) {
      return errorResponse("Booking not found", 404);
    }

    // Permission guard
    const emailParam = req.nextUrl.searchParams.get("email");
    if (session?.user?.role !== "admin") {
      const isOwner = booking.user?.toString() === session?.user?.id;
      const isEmailVerified = !!(emailParam && emailParam.toLowerCase() === booking.guestEmail?.toLowerCase());
      const isGuestCheckout = !booking.user && !session; 
      
      if (!isOwner && !isGuestCheckout && !isEmailVerified) {
        return errorResponse("Unauthorized. You do not have permission to view this reservation.", 403);
      }
    }

    return successResponse(booking, "Booking details retrieved successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("GET Booking By ID Error:", err);
    return errorResponse(err.message || "Failed to fetch booking details", 500);
  }
}

// DELETE /api/bookings/[id] (Cancel Booking)
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await auth();
    const booking = await BookingService.getBookingById(id);
    if (!booking) {
      return errorResponse("Booking not found", 404);
    }

    // Permission guard
    if (session?.user?.role !== "admin") {
      const isOwner = booking.user?.toString() === session?.user?.id;
      if (!isOwner) {
        return errorResponse("Unauthorized. You do not have permission to cancel this reservation.", 403);
      }
    }

    const cancelledBooking = await BookingService.cancelBooking(id);
    return successResponse(cancelledBooking, "Reservation cancelled successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Cancel Booking Error:", err);
    return errorResponse(err.message || "Failed to cancel reservation", 500);
  }
}
