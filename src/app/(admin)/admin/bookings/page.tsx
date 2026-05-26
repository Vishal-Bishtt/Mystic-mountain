"use client";

import React, { useEffect, useState } from "react";
import { Search, Filter, ShieldCheck, Loader2, Calendar, User, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface RoomDetails {
  name: string;
}

interface BookingRecord {
  _id: string;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  room?: RoomDetails;
  createdAt: string;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchBookings = async () => {
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (data.success) {
        setBookings(data.data);
      } else {
        toast.error(data.message || "Failed to load bookings");
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Error connecting to bookings API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this reservation? This releases room locks.")) return;

    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Reservation cancelled successfully");
        fetchBookings(); // refresh list
      } else {
        toast.error(data.message || "Failed to cancel reservation");
      }
    } catch (error) {
      console.error("Cancel booking error:", error);
      toast.error("An error occurred during cancellation.");
    }
  };

  // Filter bookings list
  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      (b.guestName?.toLowerCase() || "").includes(search.toLowerCase()) ||
      (b.guestEmail?.toLowerCase() || "").includes(search.toLowerCase()) ||
      b._id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "all" || b.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 animate-fade-in text-neutral-100 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-light uppercase tracking-wider">
            Reservations Registry
          </h1>
          <p className="text-xs text-neutral-500 font-light">
            Manage incoming arrivals, cancellations, and guest butler assignments.
          </p>
        </div>
      </div>

      <div className="bg-neutral-900 border border-white/5 p-6 rounded-xl space-y-6">
        {/* Search & Filter controls */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center text-xs">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-3 h-3.5 w-3.5 text-neutral-500" />
            <input
              type="text"
              placeholder="Search guests, emails, IDs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-neutral-950 border border-white/10 rounded pl-9 pr-3 py-2.5 outline-none focus:border-primary text-xs text-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="h-3.5 w-3.5 text-primary" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-neutral-950 border border-white/10 rounded px-4 py-2.5 outline-none text-xs text-white cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Data list */}
        {loading ? (
          <div className="py-24 text-center text-neutral-500 space-y-3">
            <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
            <p className="text-xs uppercase tracking-widest">Retrieving resort reservations...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-16 text-neutral-500 space-y-2 border border-dashed border-white/5 bg-neutral-950/20 rounded-lg">
            <p className="text-sm">No reservations matching filter queries.</p>
            <p className="text-[10px] uppercase tracking-wider text-neutral-600">
              Total registered database: {bookings.length} stays
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-white/5 rounded-lg bg-neutral-950/20">
            <table className="w-full border-collapse text-left text-xs font-light text-neutral-400">
              <thead>
                <tr className="border-b border-white/5 bg-neutral-950 uppercase tracking-widest text-[9px] text-neutral-500">
                  <th className="p-4 font-semibold">Stay ID</th>
                  <th className="p-4 font-semibold">Guest</th>
                  <th className="p-4 font-semibold">Suite Layout</th>
                  <th className="p-4 font-semibold">Dates</th>
                  <th className="p-4 font-semibold">Amount</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((res) => {
                  const checkInDate = new Date(res.checkIn).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });
                  const checkOutDate = new Date(res.checkOut).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });

                  return (
                    <tr
                      key={res._id}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="p-4 font-mono font-semibold text-neutral-200">
                        MM-{res._id.substring(0, 8).toUpperCase()}
                      </td>
                      <td className="p-4 space-y-1">
                        <div className="font-semibold text-neutral-200">{res.guestName || "Valued Guest"}</div>
                        <div className="text-[10px] text-neutral-500">{res.guestEmail}</div>
                      </td>
                      <td className="p-4 font-medium text-neutral-300">
                        {res.room?.name || "Valley View Vista Suite"}
                      </td>
                      <td className="p-4 text-[10px] whitespace-nowrap">
                        <div className="flex items-center space-x-1.5 text-neutral-300">
                          <Calendar className="h-3 w-3 text-primary shrink-0" />
                          <span>{checkInDate} - {checkOutDate}</span>
                        </div>
                      </td>
                      <td className="p-4 text-neutral-200 font-medium">
                        ₹{res.totalPrice.toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold ${
                            res.status === "confirmed"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : res.status === "completed"
                              ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              : res.status === "cancelled"
                              ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {res.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {res.status !== "cancelled" && res.status !== "completed" && (
                          <button
                            onClick={() => handleCancelBooking(res._id)}
                            className="p-1.5 text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-all"
                            title="Cancel Reservation"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
