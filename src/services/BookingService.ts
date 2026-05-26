import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import Booking, { IBooking } from "@/models/Booking";
import Room, { IRoom } from "@/models/Room";
import RoomLock from "@/models/RoomLock";
import BookingAuditLog from "@/models/BookingAuditLog";
import { logger } from "@/lib/logger";
import {
  sendBookingConfirmationEmail,
  sendAdminBookingAlert,
  sendBookingCancellationEmail,
  SMSService,
} from "@/lib/mail";

// Helpers
function getDatesInRange(startDate: Date, endDate: Date): Date[] {
  const dates: Date[] = [];
  const curr = new Date(startDate);
  curr.setHours(0, 0, 0, 0);

  const lastNight = new Date(endDate);
  lastNight.setHours(0, 0, 0, 0);
  lastNight.setDate(lastNight.getDate() - 1); // Lock up to the night before checkout

  while (curr <= lastNight) {
    dates.push(new Date(curr));
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
}

function validateStatusTransition(from: string, to: string) {
  const validTransitions: Record<string, string[]> = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["cancelled"],
    cancelled: [],
  };

  if (!validTransitions[from]?.includes(to)) {
    throw new Error(`Invalid status transition from ${from} to ${to}`);
  }
}

export class BookingService {
  // 8. Self-healing expired bookings handler (10 min timeout for pending unpaid reservations)
  static async cleanupExpiredBookings() {
    try {
      await connectToDatabase();
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

      // Find all pending bookings older than 10 minutes
      const expiredBookings = await Booking.find({
        status: "pending",
        createdAt: { $lt: tenMinutesAgo },
      });

      for (const booking of expiredBookings) {
        booking.status = "cancelled";
        await booking.save();

        // Release date locks
        await RoomLock.deleteMany({ booking: booking._id });

        // Record expiration audit log
        await BookingAuditLog.create({
          booking: booking._id,
          action: "EXPIRE",
          fromStatus: "pending",
          toStatus: "cancelled",
          metadata: { reason: "Payment timeout elapsed" },
        });

        logger.info(`[Expiry Service] Released locks and cancelled expired booking: ${booking._id}`);
      }
    } catch (error) {
      logger.error("[Expiry Service Error] Failed to cleanup expired bookings:", error instanceof Error ? { message: error.message } : undefined);
    }
  }

  static async checkAvailability(roomId: string, checkInStr: string, checkOutStr: string, excludeBookingId?: string) {
    await connectToDatabase();
    
    // First prune any expired locks
    await this.cleanupExpiredBookings();

    const checkIn = new Date(checkInStr);
    const checkOut = new Date(checkOutStr);

    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
      throw new Error("Invalid check-in or check-out date format");
    }

    if (checkIn >= checkOut) {
      throw new Error("Check-out date must be after check-in date");
    }

    // Check RoomLock collection to see if any date is already locked (only confirmed bookings write to RoomLock now)
    const datesToLock = getDatesInRange(checkIn, checkOut);
    const lockQuery: {
      room: string;
      date: { $in: Date[] };
      booking?: { $ne: mongoose.Types.ObjectId };
    } = {
      room: roomId,
      date: { $in: datesToLock },
    };

    if (excludeBookingId) {
      lockQuery.booking = { $ne: new mongoose.Types.ObjectId(excludeBookingId) };
    }

    const existingLock = await RoomLock.findOne(lockQuery);
    if (existingLock) {
      return false; // locked
    }

    // Double check with booking records for redundancy - ONLY confirmed bookings occupy the room
    const overlapQuery: any = {
      room: roomId,
      status: "confirmed",
      $or: [
        {
          checkIn: { $lt: checkOut },
          checkOut: { $gt: checkIn },
        },
      ],
    };

    if (excludeBookingId) {
      overlapQuery._id = { $ne: excludeBookingId };
    }

    const conflictingBooking = await Booking.findOne(overlapQuery);
    return !conflictingBooking;
  }

  static async createBooking(data: {
    roomId: string;
    checkIn: string;
    checkOut: string;
    guests: { adults: number; children: number };
    specialRequests?: string;
    userId?: string;
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
  }) {
    await connectToDatabase();

    // 1. Run cleanup of expired reservations to reclaim slots
    await this.cleanupExpiredBookings();

    const room = await Room.findById(data.roomId);
    if (!room) {
      throw new Error("Room inventory not found");
    }

    if (room.status === "maintenance") {
      throw new Error("This suite is currently undergoing routine maintenance");
    }

    // 2. Perform availability check
    const isAvailable = await this.checkAvailability(data.roomId, data.checkIn, data.checkOut);
    if (!isAvailable) {
      throw new Error("The selected room is occupied or reserved for the chosen dates");
    }

    const checkInDate = new Date(data.checkIn);
    const checkOutDate = new Date(data.checkOut);
    const days = Math.max(
      1,
      Math.ceil(Math.abs(checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
    );

    let subtotal = room.pricePerNight * days;

    // Apply 10% discount if authenticated booking
    const isUserBooking = !!data.userId;
    if (isUserBooking) {
      subtotal = Math.round(subtotal * 0.9);
    }

    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + tax;

    // Generate Booking reference
    const datePrefix = new Date().toISOString().split("T")[0].replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const bookingRef = `MM-${datePrefix}-${randomSuffix}`;

    // Create booking object
    const bookingPayload = {
      room: room._id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests: data.guests,
      totalPrice: total,
      status: "pending" as const,
      specialRequests: data.specialRequests || "",
      guestName: data.guestName || "",
      guestEmail: data.guestEmail || "",
      guestPhone: data.guestPhone || "",
      user: isUserBooking ? new mongoose.Types.ObjectId(data.userId) : undefined,
    };

    const booking = await Booking.create(bookingPayload);

    // Write audit log
    await BookingAuditLog.create({
      booking: booking._id,
      action: "CREATE",
      fromStatus: "none",
      toStatus: "pending",
      metadata: { checkIn: data.checkIn, checkOut: data.checkOut, roomName: room.name },
    });

    return {
      booking,
      bookingRef,
      days,
      pricePerNight: room.pricePerNight,
      subtotal,
      tax,
      total,
    };
  }

  static async confirmBooking(bookingId: string, paymentId: string) {
    await connectToDatabase();
    await this.cleanupExpiredBookings();

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    // Enforce state transition checks
    validateStatusTransition(booking.status, "confirmed");

    // Double check availability one last time before locking/confirming
    const isAvailable = await this.checkAvailability(
      booking.room.toString(),
      booking.checkIn.toISOString(),
      booking.checkOut.toISOString(),
      bookingId
    );
    if (!isAvailable) {
      booking.status = "cancelled";
      await booking.save();
      throw new Error("The room is no longer available for the selected dates.");
    }

    const previousStatus = booking.status;
    booking.status = "confirmed";
    booking.paymentId = new mongoose.Types.ObjectId(paymentId);
    await booking.save();

    // Create RoomLock documents here (atomic locking upon successful payment confirmation)
    const datesToLock = getDatesInRange(booking.checkIn, booking.checkOut);
    const locksCreated: mongoose.Document[] = [];
    try {
      for (const date of datesToLock) {
        const lock = await RoomLock.create({
          room: booking.room,
          date,
          booking: booking._id,
        });
        locksCreated.push(lock);
      }
    } catch (lockError) {
      if (locksCreated.length > 0) {
        await RoomLock.deleteMany({ _id: { $in: locksCreated.map((l) => l._id) } });
      }
      booking.status = previousStatus;
      await booking.save();
      throw new Error("Double booking collision detected during locking. Please retry.");
    }

    // Log the audit event
    await BookingAuditLog.create({
      booking: booking._id,
      action: "CONFIRM",
      fromStatus: previousStatus,
      toStatus: "confirmed",
      metadata: { paymentId },
    });

    // Prepare notifications structures
    await this.sendBookingConfirmationNotifications(booking);

    return booking;
  }

  static async cancelBooking(bookingId: string) {
    await connectToDatabase();

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    // Enforce state transition checks
    validateStatusTransition(booking.status, "cancelled");

    const previousStatus = booking.status;
    booking.status = "cancelled";
    await booking.save();

    // Release all date locks
    await RoomLock.deleteMany({ booking: booking._id });

    // Log the cancellation audit event
    await BookingAuditLog.create({
      booking: booking._id,
      action: "CANCEL",
      fromStatus: previousStatus,
      toStatus: "cancelled",
    });

    // Prepare cancellation notification
    try {
      const populated = await booking.populate("room");
      const roomName = (populated.room as unknown as IRoom)?.name || "Luxury Suite";
      const email = booking.guestEmail || "guest@example.com";
      const guestName = booking.guestName || "Valued Guest";
      const checkIn = booking.checkIn.toLocaleDateString("en-US", { dateStyle: "long" });
      const checkOut = booking.checkOut.toLocaleDateString("en-US", { dateStyle: "long" });

      await sendBookingCancellationEmail({
        to: email,
        guestName,
        bookingId: booking._id.toString(),
        roomName,
        checkIn,
        checkOut,
        totalPrice: booking.totalPrice,
      });
    } catch (error) {
      logger.error("Error sending cancellation email:", error instanceof Error ? { message: error.message } : undefined);
    }

    return booking;
  }

  static async recoverBookingPayment(bookingId: string) {
    await connectToDatabase();
    await this.cleanupExpiredBookings();

    const booking = await Booking.findById(bookingId).populate("room");
    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.status !== "pending") {
      throw new Error(`This booking cannot be resumed as its status is: ${booking.status}`);
    }

    // Log recovery audit event
    await BookingAuditLog.create({
      booking: booking._id,
      action: "RECOVER",
      fromStatus: "pending",
      toStatus: "pending",
      metadata: { source: "payment_recovery_flow" },
    });

    return booking;
  }

  static async getBookingById(id: string) {
    await connectToDatabase();
    return Booking.findById(id).populate("room").populate("user", "-password");
  }

  static async getBookingsByUser(userId: string) {
    await connectToDatabase();
    await this.cleanupExpiredBookings();
    return Booking.find({ user: userId }).populate("room").sort({ createdAt: -1 });
  }

  static async getAllBookings() {
    await connectToDatabase();
    await this.cleanupExpiredBookings();
    return Booking.find({}).populate("room").populate("user", "-password").sort({ createdAt: -1 });
  }

  // Prepares structures for email notifications
  private static async sendBookingConfirmationNotifications(booking: IBooking) {
    try {
      const populated = await booking.populate("room");
      const roomName = (populated.room as unknown as IRoom)?.name || "Luxury Suite";
      const email = booking.guestEmail || "guest@example.com";
      const guestName = booking.guestName || "Valued Guest";
      const bookingId = booking._id.toString();
      const checkIn = booking.checkIn.toLocaleDateString("en-US", { dateStyle: "long" });
      const checkOut = booking.checkOut.toLocaleDateString("en-US", { dateStyle: "long" });
      const totalPrice = booking.totalPrice;
      const paymentId = booking.paymentId?.toString() || "Captured Mock";

      // Trigger SMS notification Sandbox
      if (booking.guestPhone) {
        await SMSService.sendSMS(
          booking.guestPhone,
          `Dear ${guestName}, your reservation at Mystic Mountain (#MM-${bookingId.substring(0, 8).toUpperCase()}) is confirmed. We look forward to welcoming you.`
        );
      }

      logger.info(`[Email Queue] Sending HTML Receipt to ${email} using Resend`);
      await sendBookingConfirmationEmail({
        to: email,
        guestName,
        bookingId,
        roomName,
        checkIn,
        checkOut,
        totalPrice,
        paymentId,
      });

      logger.info(`[Email Queue] Sending Concierge notification alert to admin`);
      await sendAdminBookingAlert({
        to: "admin@mysticmountain.com",
        guestName,
        bookingId,
        roomName,
        checkIn,
        checkOut,
        totalPrice,
        paymentId,
        guestEmail: email,
        guestPhone: booking.guestPhone,
      });
    } catch (error) {
      logger.error("Error in sending booking notifications:", error instanceof Error ? { message: error.message } : undefined);
    }
  }
}
