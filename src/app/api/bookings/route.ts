import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { bookingSchema } from "@/validators";
import { BookingService } from "@/services/BookingService";
import { PaymentService } from "@/services/PaymentService";
import { successResponse, errorResponse } from "@/utils/api-response";
import { IRoom } from "@/models/Room";

// GET /api/bookings
export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return errorResponse("Authentication credentials required", 401);
    }

    if (session.user?.role === "admin") {
      const bookings = await BookingService.getAllBookings();
      return successResponse(bookings, "All resort reservations fetched");
    } else {
      const bookings = await BookingService.getBookingsByUser(session.user.id);
      return successResponse(bookings, "User reservations fetched");
    }
  } catch (error: unknown) {
    const err = error as Error;
    console.error("GET Bookings Error:", err);
    return errorResponse(err.message || "Failed to fetch bookings", 500);
  }
}

// POST /api/bookings
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const body = await req.json();

    if (body.bookingId) {
      // 1. Recover existing pending booking details
      const booking = await BookingService.recoverBookingPayment(body.bookingId);
      
      // 2. Re-initialize payment order
      const paymentDetails = await PaymentService.createOrder(
        booking._id.toString(),
        booking.totalPrice,
        session?.user?.id
      );

      return successResponse(
        {
          booking,
          invoice: {
            days: Math.max(
              1,
              Math.ceil(
                Math.abs(booking.checkOut.getTime() - booking.checkIn.getTime()) / (1000 * 60 * 60 * 24)
              )
            ),
            pricePerNight: (booking.room as unknown as IRoom)?.pricePerNight || 24000,
            subtotal: booking.totalPrice - Math.round((booking.totalPrice / 1.18) * 0.18),
            tax: Math.round((booking.totalPrice / 1.18) * 0.18),
            total: booking.totalPrice,
          },
          payment: {
            ...paymentDetails,
            key: process.env.RAZORPAY_KEY_ID || "rzp_test_mockkey",
          },
        },
        "Booking payment recovery initialized successfully"
      );
    }

    // Validate body schema
    const validationResult = bookingSchema.safeParse(body);
    if (!validationResult.success) {
      return errorResponse("Validation error", 400, validationResult.error.flatten().fieldErrors);
    }

    const bookingData = validationResult.data;

    // Check session context to see if they are a guest or authenticated user
    let userId: string | undefined = undefined;
    let guestName = bookingData.guestName;
    let guestEmail = bookingData.guestEmail;
    const guestPhone = bookingData.guestPhone;

    if (session?.user) {
      userId = session.user.id;
      // Fetch user profile info if guest fields were left empty
      guestName = guestName || session.user.name || "Authenticated Guest";
      guestEmail = guestEmail || session.user.email || "";
    } else {
      // Validate guest-specific fields for unauthenticated guests
      if (!guestName || !guestEmail || !guestPhone) {
        return errorResponse(
          "Guest name, email, and phone number are required for guest bookings",
          400,
          {
            guestName: !guestName ? "Guest name is required" : null,
            guestEmail: !guestEmail ? "Guest email is required" : null,
            guestPhone: !guestPhone ? "Guest phone is required" : null,
          }
        );
      }
    }

    // 1. Create Pending Booking with dynamic pricing
    const bookingDetails = await BookingService.createBooking({
      roomId: bookingData.roomId,
      checkIn: bookingData.checkIn,
      checkOut: bookingData.checkOut,
      guests: bookingData.guests,
      specialRequests: bookingData.specialRequests,
      userId,
      guestName,
      guestEmail,
      guestPhone,
    });

    // 2. Initialize Payment order through Razorpay
    const paymentDetails = await PaymentService.createOrder(
      bookingDetails.booking._id.toString(),
      bookingDetails.total,
      userId
    );

    return successResponse(
      {
        booking: bookingDetails.booking,
        invoice: {
          days: bookingDetails.days,
          pricePerNight: bookingDetails.pricePerNight,
          subtotal: bookingDetails.subtotal,
          tax: bookingDetails.tax,
          total: bookingDetails.total,
          bookingRef: bookingDetails.bookingRef,
        },
        payment: {
          ...paymentDetails,
          key: process.env.RAZORPAY_KEY_ID || "rzp_test_mockkey",
        },
      },
      "Booking initiated and payment order created successfully",
      201
    );
  } catch (error: unknown) {
    const err = error as Error;
    console.error("POST Booking Error:", err);
    return errorResponse(err.message || "Failed to initiate booking", 500);
  }
}
