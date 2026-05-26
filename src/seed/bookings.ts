import Booking from "../models/Booking";
import Payment from "../models/Payment";
import RoomLock from "../models/RoomLock";
import mongoose from "mongoose";

const getDatesInRange = (startDate: Date, endDate: Date): Date[] => {
  const dates: Date[] = [];
  const curr = new Date(startDate);
  curr.setUTCHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setUTCHours(0, 0, 0, 0);

  while (curr < end) {
    dates.push(new Date(curr));
    curr.setUTCDate(curr.getUTCDate() + 1);
  }
  return dates;
};

export const seedBookingsAndPayments = async (users: any[], rooms: any[]) => {
  console.log("Seeding bookings and payments...");

  const admin = users.find((u) => u.role === "admin");
  const guest = users.find((u) => u.role === "guest");
  const samantha = users.find((u) => u.email === "samantha@example.com");
  const marcus = users.find((u) => u.email === "marcus@example.com");

  const room1 = rooms.find((r) => r.slug === "valley-view-vista-suite");
  const room2 = rooms.find((r) => r.slug === "mystic-peak-private-villa");
  const room3 = rooms.find((r) => r.slug === "alpen-sky-penthouse");
  const room4 = rooms.find((r) => r.slug === "standard-evergreen-room");

  const bookingsData = [
    {
      user: guest?._id,
      room: room1?._id,
      checkIn: new Date("2026-06-15T12:00:00.000Z"),
      checkOut: new Date("2026-06-18T11:00:00.000Z"),
      guests: { adults: 2, children: 0 },
      totalPrice: (room1?.pricePerNight || 24000) * 3 * 1.18,
      status: "confirmed" as const,
      specialRequests: "Requesting high floor if possible.",
      paymentStatus: "captured" as const,
    },
    {
      user: samantha?._id,
      room: room2?._id,
      checkIn: new Date("2026-07-10T12:00:00.000Z"),
      checkOut: new Date("2026-07-12T11:00:00.000Z"),
      guests: { adults: 3, children: 1 },
      totalPrice: (room2?.pricePerNight || 48000) * 2 * 1.18,
      status: "confirmed" as const,
      specialRequests: "Vegan meals for breakfast.",
      paymentStatus: "captured" as const,
    },
    {
      user: marcus?._id,
      room: room3?._id,
      checkIn: new Date("2026-08-01T12:00:00.000Z"),
      checkOut: new Date("2026-08-05T11:00:00.000Z"),
      guests: { adults: 4, children: 2 },
      totalPrice: (room3?.pricePerNight || 75000) * 4 * 1.18,
      status: "pending" as const,
      specialRequests: "Helicopter transfer coordination requested.",
      paymentStatus: "pending" as const,
    },
    {
      room: room4?._id,
      checkIn: new Date("2026-05-10T12:00:00.000Z"),
      checkOut: new Date("2026-05-12T11:00:00.000Z"),
      guests: { adults: 1, children: 0 },
      totalPrice: (room4?.pricePerNight || 12000) * 2 * 1.18,
      status: "completed" as const,
      guestName: "Emily Watson",
      guestEmail: "emily@example.com",
      guestPhone: "+919876543210",
      paymentStatus: "captured" as const,
    },
  ];

  for (const data of bookingsData) {
    // Check if duplicate booking already exists
    const existing = await Booking.findOne({
      room: data.room,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
    });

    if (!existing) {
      const booking = await Booking.create({
        user: data.user,
        room: data.room,
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        guests: data.guests,
        totalPrice: Math.round(data.totalPrice),
        status: data.status,
        specialRequests: data.specialRequests,
        guestName: data.guestName,
        guestEmail: data.guestEmail,
        guestPhone: data.guestPhone,
      });

      console.log(`Created booking reference ${booking._id} for room ${data.room}`);

      // Create Payment entry
      const payment = await Payment.create({
        user: data.user,
        booking: booking._id,
        amount: Math.round(data.totalPrice),
        status: data.paymentStatus,
        provider: "manual",
        razorpayOrderId: data.paymentStatus === "captured" ? `order_seed_${Math.floor(Math.random() * 100000)}` : undefined,
        razorpayPaymentId: data.paymentStatus === "captured" ? `pay_seed_${Math.floor(Math.random() * 100000)}` : undefined,
      });

      // Update booking reference with payment
      booking.paymentId = payment._id;
      await booking.save();

      console.log(`Created payment reference ${payment._id} with status: ${data.paymentStatus}`);

      // Write RoomLocks for confirmed/completed bookings
      if (data.status === "confirmed" || data.status === "completed") {
        const datesToLock = getDatesInRange(data.checkIn, data.checkOut);
        for (const date of datesToLock) {
          await RoomLock.create({
            room: data.room,
            date,
            booking: booking._id,
          });
        }
        console.log(`Locked ${datesToLock.length} dates for room ${data.room}`);
      }
    } else {
      console.log(`Booking for room ${data.room} from ${data.checkIn.toISOString().split("T")[0]} already exists.`);
    }
  }
};
