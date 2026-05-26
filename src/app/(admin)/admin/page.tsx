"use client";

import React, { useEffect, useState } from "react";
import {
  IndianRupee,
  BedDouble,
  CalendarDays,
  Percent,
  ShieldCheck,
  Download,
  Loader2,
  Users,
  TrendingUp,
} from "lucide-react";
import { StatsCard } from "@/components/shared/StatsCard";
import { toast } from "sonner";

interface AnalyticsData {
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
  recentBookings: {
    _id: string;
    guestName: string;
    room?: { name: string };
    checkIn: string;
    totalPrice: number;
    status: string;
  }[];
  monthlyRevenue: { name: string; revenue: number; bookings: number }[];
  roomPopularity: { name: string; bookingsCount: number; revenue: number }[];
  exportableReport: { headers: string[]; rows: (string | number)[][] };
}

export default function AdminPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("/api/admin/analytics");
      const resJson = await res.json();
      if (res.ok && resJson.success) {
        setData(resJson.data);
      } else {
        toast.error(resJson.message || "Failed to load metrics");
      }
    } catch {
      toast.error("Network error retrieving administrative telemetry");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleDownloadReport = () => {
    if (!data?.exportableReport) {
      toast.error("No reports data compiled yet");
      return;
    }

    const { headers, rows } = data.exportableReport;
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((val) => `"${val}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `mystic_mountain_occupancy_report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV report file downloaded");
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-muted-foreground font-sans">
        <Loader2 className="h-8 w-8 text-primary animate-spin mb-4" />
        <p className="text-xs uppercase tracking-widest">Retrieving resort system stats...</p>
      </div>
    );
  }

  const stats = data?.stats || {
    totalRevenue: 0,
    bookingsCount: 0,
    confirmedCount: 0,
    cancelledCount: 0,
    cancellationRate: 0,
    roomsCount: 0,
    usersCount: 0,
    occupancyRate: 0,
  };

  return (
    <div className="space-y-8 animate-fade-in text-neutral-100 font-sans">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-light uppercase tracking-wider">
            Admin Console
          </h1>
          <p className="text-xs text-neutral-500 font-light">
            Overview of resort metrics and live revenue summaries.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadReport}
            className="bg-neutral-900 border border-white/10 hover:bg-neutral-800 text-[10px] uppercase font-bold tracking-widest text-neutral-300 px-4 py-2.5 rounded flex items-center gap-2 cursor-pointer transition-all"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Report</span>
          </button>
          <div className="bg-neutral-900 border border-white/5 px-4 py-2.5 rounded flex items-center space-x-2 text-[10px] uppercase font-bold tracking-widest text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            <span>Concierge Core API V1.4</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Gross Revenue"
          value={`₹${stats.totalRevenue.toLocaleString()}`}
          description="Captured payment order sum"
          icon={IndianRupee}
          trend={{ value: "Live", positive: true }}
          className="bg-neutral-900 border-white/5 text-white"
        />
        <StatsCard
          title="Total Registered Guests"
          value={`${stats.usersCount} Profiles`}
          description="Active guest user accounts"
          icon={Users}
          trend={{ value: "Unified", positive: true }}
          className="bg-neutral-900 border-white/5 text-white"
        />
        <StatsCard
          title="Total Reservations"
          value={`${stats.bookingsCount} Stays`}
          description={`Confirmed: ${stats.confirmedCount} | Cancelled: ${stats.cancelledCount}`}
          icon={CalendarDays}
          trend={{ value: `${stats.cancellationRate}% Cancel`, positive: stats.cancellationRate < 20 }}
          className="bg-neutral-900 border-white/5 text-white"
        />
        <StatsCard
          title="Resort Occupancy"
          value={`${stats.occupancyRate}%`}
          description="Calculated room booking overlaps today"
          icon={Percent}
          trend={{ value: "Dynamic", positive: stats.occupancyRate > 50 }}
          className="bg-neutral-900 border-white/5 text-white"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Reservations Table */}
        <div className="lg:col-span-2 bg-neutral-900 border border-white/5 rounded-xl overflow-hidden shadow-xl">
          <div className="p-6 border-b border-white/5">
            <h3 className="font-display text-sm font-light text-neutral-100 uppercase tracking-widest">
              Recent Check-In Transactions
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-light text-neutral-400">
              <thead>
                <tr className="border-b border-white/5 bg-neutral-950 uppercase tracking-widest text-[9px] text-neutral-500">
                  <th className="p-4 font-semibold">Stay ID</th>
                  <th className="p-4 font-semibold">Guest</th>
                  <th className="p-4 font-semibold">Suite Layout</th>
                  <th className="p-4 font-semibold">Check-In Date</th>
                  <th className="p-4 font-semibold">Amount</th>
                  <th className="p-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.recentBookings && data.recentBookings.length > 0 ? (
                  data.recentBookings.map((res) => (
                    <tr key={res._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4 font-mono font-semibold text-neutral-200">
                        MM-{res._id.substring(0, 8).toUpperCase()}
                      </td>
                      <td className="p-4 font-medium text-neutral-300">{res.guestName}</td>
                      <td className="p-4">{res.room?.name || "Valley View Vista Suite"}</td>
                      <td className="p-4 whitespace-nowrap">
                        {new Date(res.checkIn).toLocaleDateString("en-US", { dateStyle: "medium" })}
                      </td>
                      <td className="p-4 text-neutral-300">₹{res.totalPrice.toLocaleString()}</td>
                      <td className="p-4 text-right">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold ${
                            res.status === "confirmed"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : res.status === "cancelled"
                              ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {res.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-neutral-500 italic">
                      No recent transactions registered
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Room Popularity Sidebar */}
        <div className="bg-neutral-900 border border-white/5 rounded-xl p-6 space-y-6 shadow-xl">
          <div>
            <h3 className="font-display text-sm font-light text-neutral-100 uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Suite Popularity
            </h3>
            <p className="text-[10px] text-neutral-500 font-light mt-1">
              Top room layouts sorted by customer check-in counts.
            </p>
          </div>

          <div className="space-y-4">
            {data?.roomPopularity && data.roomPopularity.length > 0 ? (
              data.roomPopularity.map((room, idx) => (
                <div key={room.name} className="space-y-2">
                  <div className="flex justify-between text-xs font-light">
                    <span className="text-neutral-300 truncate max-w-[170px] font-medium">
                      {idx + 1}. {room.name}
                    </span>
                    <span className="text-neutral-400 font-semibold">{room.bookingsCount} bookings</span>
                  </div>
                  <div className="w-full bg-neutral-950 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          (room.bookingsCount /
                            (data.roomPopularity[0]?.bookingsCount || 1)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="text-[9px] text-neutral-500 text-right">
                    Generated Revenue: ₹{room.revenue.toLocaleString()}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-neutral-500 italic">No room statistics accumulated yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
