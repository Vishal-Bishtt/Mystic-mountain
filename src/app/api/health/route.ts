import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";

export async function GET() {
  const status = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: {
      status: "disconnected",
      readyState: 0,
    },
    environment: {
      mongodb: !!process.env.MONGODB_URI,
      nextauth: !!process.env.NEXTAUTH_SECRET,
      razorpay: !!process.env.RAZORPAY_KEY_ID,
      resend: !!process.env.RESEND_API_KEY,
    },
  };

  try {
    await connectToDatabase();
    const readyState = mongoose.connection.readyState;
    const states: Record<number, string> = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };
    status.database.readyState = readyState;
    status.database.status = states[readyState] || "unknown";

    if (readyState !== 1) {
      status.status = "degraded";
    }
  } catch (error) {
    status.status = "unhealthy";
    status.database.status = "error";
  }

  return NextResponse.json(status, {
    status: status.status === "healthy" ? 200 : 503,
  });
}
