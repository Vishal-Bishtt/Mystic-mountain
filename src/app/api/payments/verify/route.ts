import { NextRequest } from "next/server";
import { paymentVerifySchema } from "@/validators";
import { PaymentService } from "@/services/PaymentService";
import { successResponse, errorResponse } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate body schema
    const validationResult = paymentVerifySchema.safeParse(body);
    if (!validationResult.success) {
      return errorResponse("Validation error", 400, validationResult.error.flatten().fieldErrors);
    }

    const { bookingId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = validationResult.data;

    const payment = await PaymentService.verifyPayment({
      bookingId,
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
    });

    return successResponse(payment, "Payment verified and booking confirmed successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Payment Verification Error:", err);
    return errorResponse(err.message || "Payment signature verification failed", 500);
  }
}
