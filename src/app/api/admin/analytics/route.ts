import { auth } from "@/auth";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import User from "@/models/User";
import { connectToDatabase } from "@/lib/db";
import { successResponse, errorResponse } from "@/utils/api-response";

// Simple in-memory cache for analytics to reduce DB load
let cachedAnalytics: {
  stats: {
    totalRevenue: number;
    bookingsCount: number;
    confirmedCount: number;
    cancelledCount: number;
    cancellationRate: number;
    roomsCount: number;
    usersCount: number;
    occupancyRate: number;
  };
  recentBookings: unknown[];
  monthlyRevenue: { name: string; revenue: number; bookings: number }[];
  roomPopularity: { name: string; bookingsCount: number; revenue: number }[];
  exportableReport: { headers: string[]; rows: (string | number)[][] };
  timestamp: number;
} | null = null;

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes TTL

export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "admin") {
      return errorResponse("Unauthorized. Administrative credentials required.", 401);
    }

    const now = Date.now();
    if (cachedAnalytics && now - cachedAnalytics.timestamp < CACHE_TTL) {
      console.log("[Analytics Cache] Serving cached dashboard metrics");
      return successResponse(cachedAnalytics, "Analytics compiled successfully (Cached)");
    }

    await connectToDatabase();

    // 1. Calculate Statistics & Counts
    const totalBookingsCount = await Booking.countDocuments({});
    const confirmedBookingsCount = await Booking.countDocuments({ status: "confirmed" });
    const cancelledCount = await Booking.countDocuments({ status: "cancelled" });
    const roomsCount = await Room.countDocuments({});
    const usersCount = await User.countDocuments({ role: "user" });

    // Calculate cancellation rate
    const cancellationRate =
      totalBookingsCount > 0 ? Math.round((cancelledCount / totalBookingsCount) * 100) : 0;

    // 2. Real Revenue Aggregation
    const revenueAggregation = await Booking.aggregate([
      { $match: { status: "confirmed" } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]);
    const totalRevenue = revenueAggregation[0]?.total || 0;

    // 3. Occupancy Rate Calculations
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const occupiedRoomsCount = await Booking.countDocuments({
      status: "confirmed",
      checkIn: { $lt: tomorrow },
      checkOut: { $gt: today },
    });
    const occupancyRate = roomsCount > 0 ? Math.round((occupiedRoomsCount / roomsCount) * 100) : 0;

    // 4. Retrieve Recent Bookings
    const recentBookings = await Booking.find({})
      .populate("room")
      .populate("user", "-password")
      .sort({ createdAt: -1 })
      .limit(5);

    // 5. Monthly Earnings Reports & Aggregations
    const monthlyAggregation = await Booking.aggregate([
      { $match: { status: "confirmed" } },
      {
        $group: {
          _id: { $month: "$checkIn" },
          revenue: { $sum: "$totalPrice" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyRevenue = monthlyAggregation.map((item) => ({
      name: monthNames[item._id - 1] || `Month ${item._id}`,
      revenue: item.revenue,
      bookings: item.count,
    }));

    // Fill empty months if none exist to avoid empty charts
    if (monthlyRevenue.length === 0) {
      monthlyRevenue.push({ name: monthNames[new Date().getMonth()], revenue: 0, bookings: 0 });
    }

    // 6. Room Popularity Metrics
    const popularityAggregation = await Booking.aggregate([
      { $match: { status: "confirmed" } },
      {
        $group: {
          _id: "$room",
          bookingsCount: { $sum: 1 },
          totalRevenue: { $sum: "$totalPrice" },
        },
      },
      { $sort: { bookingsCount: -1 } },
      { $limit: 5 },
    ]);

    const roomPopularity = await Promise.all(
      popularityAggregation.map(async (item) => {
        const roomDetails = await Room.findById(item._id).select("name");
        return {
          name: roomDetails?.name || "Unknown Suite Layout",
          bookingsCount: item.bookingsCount,
          revenue: item.totalRevenue,
        };
      })
    );

    // 7. Exportable Admin CSV Report Structure
    const exportableReport = {
      headers: ["Suite Name", "Confirmed Stays", "Total Revenue (INR)"],
      rows: roomPopularity.map((item) => [item.name, item.bookingsCount, item.revenue]),
    };

    // Store in cache
    cachedAnalytics = {
      stats: {
        totalRevenue,
        bookingsCount: totalBookingsCount,
        confirmedCount: confirmedBookingsCount,
        cancelledCount,
        cancellationRate,
        roomsCount,
        usersCount,
        occupancyRate,
      },
      recentBookings,
      monthlyRevenue,
      roomPopularity,
      exportableReport,
      timestamp: now,
    };

    return successResponse(cachedAnalytics, "Analytics compiled successfully");
  } catch (error: unknown) {
    const err = error as Error;
    console.error("GET Analytics Error:", err);
    return errorResponse(err.message || "Failed to compile admin analytics", 500);
  }
}
