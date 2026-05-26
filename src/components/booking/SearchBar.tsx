"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Users, Search } from "lucide-react";

export function SearchBar() {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut) return;

    // Navigate to stay page with search parameters
    router.push(
      `/stay?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-5xl mx-auto bg-card border border-border/50 rounded-xl p-4 md:p-6 shadow-xl flex flex-col lg:flex-row items-center gap-4 text-card-foreground"
    >
      {/* Check In */}
      <div className="w-full flex-grow flex flex-col space-y-1.5 px-3">
        <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-primary" />
          Check In
        </label>
        <input
          type="date"
          required
          min={new Date().toISOString().split("T")[0]}
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className="bg-transparent border-0 border-b border-border/50 focus:border-primary focus:ring-0 p-1 text-sm outline-none text-foreground w-full"
        />
      </div>

      {/* Vertical divider on desktop */}
      <div className="hidden lg:block h-10 w-px bg-border/50" />

      {/* Check Out */}
      <div className="w-full flex-grow flex flex-col space-y-1.5 px-3">
        <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-primary" />
          Check Out
        </label>
        <input
          type="date"
          required
          min={checkIn || new Date().toISOString().split("T")[0]}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="bg-transparent border-0 border-b border-border/50 focus:border-primary focus:ring-0 p-1 text-sm outline-none text-foreground w-full"
        />
      </div>

      {/* Vertical divider on desktop */}
      <div className="hidden lg:block h-10 w-px bg-border/50" />

      {/* Guests */}
      <div className="w-full lg:w-60 flex flex-col space-y-1.5 px-3">
        <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-primary" />
          Guests
        </label>
        <select
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className="bg-transparent border-0 border-b border-border/50 focus:border-primary focus:ring-0 p-1 pr-10 text-sm outline-none text-foreground w-full appearance-none cursor-pointer"
          style={{
            backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23C5A880' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 4px center",
            backgroundSize: "16px",
          }}
        >
          <option value="1" className="bg-card">1</option>
          <option value="2" className="bg-card">2</option>
          <option value="3" className="bg-card">3</option>
          <option value="4" className="bg-card">4</option>
          <option value="5" className="bg-card">5+</option>
        </select>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full lg:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs uppercase tracking-widest px-8 py-4 rounded-lg flex items-center justify-center gap-2 shrink-0 transition-colors shadow-lg shadow-primary/10"
      >
        <Search className="h-4 w-4" />
        <span>Explore Rooms</span>
      </button>
    </form>
  );
}
export default SearchBar;
