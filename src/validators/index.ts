import * as z from "zod";

// Authentication Validators
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// Room Validators
export const roomSchema = z.object({
  name: z.string().min(3, "Room name must be at least 3 characters"),
  slug: z.string().min(3, "Slug is required"),
  type: z.enum(["deluxe", "suite", "villa", "penthouse"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
  summary: z.string().min(5, "Summary must be at least 5 characters"),
  images: z.array(z.string()).default([]),
  pricePerNight: z.number().min(0, "Price per night cannot be negative"),
  capacity: z.number().min(1, "Capacity must be at least 1 guest"),
  size: z.number().min(1, "Room size must be positive"),
  bedType: z.string().min(2, "Bed type is required"),
  amenities: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  status: z.enum(["available", "occupied", "maintenance"]).default("available"),
});

// Booking Validators
export const bookingSchema = z.object({
  roomId: z.string().min(1, "Room ID is required"),
  checkIn: z.string().min(1, "Check-in date is required"),
  checkOut: z.string().min(1, "Check-out date is required"),
  guests: z.object({
    adults: z.number().min(1, "At least 1 adult is required"),
    children: z.number().min(0).default(0),
  }),
  specialRequests: z.string().optional(),
  userId: z.string().optional(),
  guestName: z.string().optional(),
  guestEmail: z.string().email("Invalid guest email").optional().or(z.literal("")),
  guestPhone: z.string().optional(),
});

// Guest Details Validator specifically for validation on guest booking submission
export const guestBookingDetailsSchema = z.object({
  guestName: z.string().min(2, "Name must be at least 2 characters"),
  guestEmail: z.string().email("Invalid email address"),
  guestPhone: z.string().min(10, "Phone number must be at least 10 digits"),
});

// Profile Update Validator
export const profileUpdateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  email: z.string().email("Invalid email address").optional(),
  image: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal("")),
});

// Payment Verification Validator
export const paymentVerifySchema = z.object({
  razorpayPaymentId: z.string().min(1, "Razorpay payment ID is required"),
  razorpayOrderId: z.string().min(1, "Razorpay order ID is required"),
  razorpaySignature: z.string().min(1, "Razorpay signature is required"),
  bookingId: z.string().min(1, "Booking ID is required"),
});
