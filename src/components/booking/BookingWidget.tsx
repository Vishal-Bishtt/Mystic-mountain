"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, Users, Star } from "lucide-react";
import { IRoom } from "@/models/Room";

interface BookingWidgetProps {
  room: Partial<IRoom>;
}

export function BookingWidget({ room }: BookingWidgetProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Load date parameters from search url params if they exist
  const initialCheckIn = searchParams.get("checkIn") || "";
  const initialCheckOut = searchParams.get("checkOut") || "";
  const initialGuests = Number(searchParams.get("guests") || "2");

  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [adults, setAdults] = useState(initialGuests > 0 ? Math.min(room.capacity || 2, initialGuests) : 2);
  const [children, setChildren] = useState(0);

  const [isChecking, setIsChecking] = useState(false);
  const [isOccupied, setIsOccupied] = useState(false);

  useEffect(() => {
    if (!checkIn || !checkOut || !room._id) {
      setIsOccupied(false);
      return;
    }

    const checkRoomAvailability = async () => {
      setIsChecking(true);
      try {
        const res = await fetch(
          `/api/bookings/check-availability?roomId=${room._id}&checkIn=${checkIn}&checkOut=${checkOut}`
        );
        const json = await res.json();
        if (json.success) {
          setIsOccupied(!json.data.available);
        }
      } catch (err) {
        console.error("Failed to check availability:", err);
      } finally {
        setIsChecking(false);
      }
    };

    const timer = setTimeout(checkRoomAvailability, 300);
    return () => clearTimeout(timer);
  }, [checkIn, checkOut, room._id]);

  const pricePerNight = room.pricePerNight || 18000;
  const maxCapacity = room.capacity || 2;

  // Simple day calculator
  const calculateDays = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const days = calculateDays();
  const basePrice = pricePerNight * (days || 1);
  const tax = Math.round(basePrice * 0.18); // 18% luxury GST
  const total = basePrice + tax;

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut || isOccupied) return;

    // Direct user to booking validation page with params
    router.push(
      `/booking?roomId=${room._id || "mock-id"}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}`
    );
  };

  return (
    <div className="bg-card border border-border/50 rounded-xl p-6 shadow-xl sticky top-28 space-y-6 text-card-foreground">
      {/* Price Header */}
      <div className="flex items-baseline justify-between border-b border-border/30 pb-4">
        <div>
          <span className="font-display text-2xl font-light text-foreground">
            ₹{pricePerNight.toLocaleString()}
          </span>
          <span className="text-xs text-muted-foreground font-light"> / night</span>
        </div>
        <div className="flex items-center space-x-1 text-xs font-semibold">
          <Star className="h-3.5 w-3.5 fill-primary text-primary" />
          <span>5.0</span>
        </div>
      </div>

      {/* Date Selector Forms */}
      <form onSubmit={handleBook} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {/* Check In */}
          <div className="flex flex-col space-y-1.5 border border-border/50 rounded-lg p-2.5 bg-background">
            <label className="text-[9px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1">
              <CalendarDays className="h-3 w-3 text-primary" />
              Check-In
            </label>
            <input
              type="date"
              required
              min={new Date().toISOString().split("T")[0]}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="bg-transparent border-0 text-xs outline-none text-foreground p-0 mt-0.5"
            />
          </div>

          {/* Check Out */}
          <div className="flex flex-col space-y-1.5 border border-border/50 rounded-lg p-2.5 bg-background">
            <label className="text-[9px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1">
              <CalendarDays className="h-3 w-3 text-primary" />
              Check-Out
            </label>
            <input
              type="date"
              required
              min={checkIn || new Date().toISOString().split("T")[0]}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="bg-transparent border-0 text-xs outline-none text-foreground p-0 mt-0.5"
            />
          </div>
        </div>

        {/* Guests selector */}
        <div className="border border-border/50 rounded-lg p-3 bg-background space-y-2">
          <label className="text-[9px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1">
            <Users className="h-3 w-3 text-primary" />
            Guests
          </label>
          <div className="flex items-center justify-between text-xs pt-1">
            <div className="space-y-0.5">
              <span className="font-semibold block">Adults</span>
              <span className="text-[10px] text-muted-foreground">Age 13+</span>
            </div>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setAdults(Math.max(1, adults - 1))}
                className="h-6 w-6 rounded-full border border-border/80 flex items-center justify-center font-bold text-muted-foreground hover:text-foreground"
              >
                -
              </button>
              <span className="w-4 text-center font-semibold">{adults}</span>
              <button
                type="button"
                onClick={() => setAdults(Math.min(maxCapacity, adults + 1))}
                className="h-6 w-6 rounded-full border border-border/80 flex items-center justify-center font-bold text-muted-foreground hover:text-foreground"
              >
                +
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-border/20">
            <div className="space-y-0.5">
              <span className="font-semibold block">Children</span>
              <span className="text-[10px] text-muted-foreground">Age 2-12</span>
            </div>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setChildren(Math.max(0, children - 1))}
                className="h-6 w-6 rounded-full border border-border/80 flex items-center justify-center font-bold text-muted-foreground hover:text-foreground"
              >
                -
              </button>
              <span className="w-4 text-center font-semibold">{children}</span>
              <button
                type="button"
                onClick={() => setChildren(Math.min(maxCapacity - adults, children + 1))}
                className="h-6 w-6 rounded-full border border-border/80 flex items-center justify-center font-bold text-muted-foreground hover:text-foreground"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Pricing break downs (rendered if dates selected) */}
        {days > 0 && (
          <div className="space-y-2.5 text-xs text-muted-foreground pt-4 border-t border-border/30">
            <div className="flex justify-between">
              <span>
                ₹{pricePerNight.toLocaleString()} x {days} nights
              </span>
              <span>₹{basePrice.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Luxury Resort Fee (18% GST)</span>
              <span>₹{tax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-foreground border-t border-border/30 pt-3">
              <span>Estimated Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Submit */}
        {isOccupied && (
          <p className="text-[11px] text-red-500 font-semibold text-center mt-2 animate-pulse">
            This suite is fully occupied or reserved for the selected dates.
          </p>
        )}
        <button
          type="submit"
          disabled={isOccupied || isChecking}
          className="w-full bg-primary hover:bg-primary/95 disabled:bg-neutral-600 disabled:text-neutral-300 disabled:cursor-not-allowed text-primary-foreground text-xs uppercase tracking-widest font-semibold py-3.5 rounded-lg transition-all"
        >
          {isChecking ? "Checking Availability..." : isOccupied ? "Fully Occupied" : "Reserve Suite"}
        </button>
      </form>
    </div>
  );
}
export default BookingWidget;
