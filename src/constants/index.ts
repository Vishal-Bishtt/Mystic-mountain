export const ROLES = {
  USER: "user",
  GUEST: "guest",
  ADMIN: "admin",
} as const;

export const BOOKING_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
} as const;

export const ROOM_STATUS = {
  AVAILABLE: "available",
  OCCUPIED: "occupied",
  MAINTENANCE: "maintenance",
} as const;

export const PAYMENT_STATUS = {
  PENDING: "pending",
  CAPTURED: "captured",
  FAILED: "failed",
  REFUNDED: "refunded",
} as const;

export const DYNAMIC_PRICING = {
  GUEST_DISCOUNT_PERCENT: 10, // Optional logged-in account booking discount
} as const;
