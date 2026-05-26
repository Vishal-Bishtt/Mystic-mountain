"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { User, Calendar, Compass, Loader2 } from "lucide-react";
import { StatsCard } from "@/components/shared/StatsCard";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [activeBookingsCount, setActiveBookingsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetch("/api/bookings")
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            const active = data.data.filter((b: { status: string }) => b.status === "confirmed").length;
            setActiveBookingsCount(active);
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [session]);

  if (status === "loading" || loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-muted-foreground font-sans">
        <Loader2 className="h-8 w-8 text-primary animate-spin mb-4" />
        <p className="text-xs uppercase tracking-widest">Retrieving VIP Guest Details...</p>
      </div>
    );
  }

  const userName = session?.user?.name || "Valued Guest";
  const userEmail = session?.user?.email || "guest@mysticmountain.com";

  return (
    <div className="space-y-8 animate-fade-in text-neutral-100">
      {/* Welcome Card banner */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 border border-white/5 p-6 md:p-8 rounded-xl text-white space-y-2 relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-[radial-gradient(circle_at_right,rgba(197,168,128,0.15),transparent)] pointer-events-none" />
        <span className="text-[9px] uppercase tracking-widest text-primary font-bold">
          VIP Guest Membership
        </span>
        <h1 className="font-display text-2xl md:text-3xl font-light">
          Welcome back to the Heights, {userName}
        </h1>
        <p className="text-xs text-neutral-400 font-light max-w-md">
          Explore your active bookings, request custom concierge services, or change checkout particulars.
        </p>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatsCard
          title="Active Chalet Bookings"
          value={`${activeBookingsCount} Stay${activeBookingsCount !== 1 ? "s" : ""}`}
          description={activeBookingsCount > 0 ? "Upcoming mountain retreat confirmed" : "No active stays currently scheduled"}
          icon={Calendar}
        />
        <StatsCard
          title="Membership Tier"
          value="Gold Club"
          description="24/7 Butler & Complimentary Airport Transfer"
          icon={User}
        />
        <StatsCard
          title="Resort Points"
          value="8,500 pts"
          description="Equivalent to ₹8,500 spa credits"
          icon={Compass}
        />
      </div>

      {/* Details Box */}
      <div className="bg-neutral-900 border border-white/5 rounded-xl p-6 space-y-4">
        <h3 className="font-display text-lg font-light text-neutral-200 border-b border-white/5 pb-3">
          Registered Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-light text-neutral-400">
          <div className="space-y-1">
            <span className="block font-semibold uppercase tracking-wider text-[10px] text-neutral-500">Full Name</span>
            <span className="text-neutral-200">{userName}</span>
          </div>
          <div className="space-y-1">
            <span className="block font-semibold uppercase tracking-wider text-[10px] text-neutral-500">Email Address</span>
            <span className="text-neutral-200">{userEmail}</span>
          </div>
          <div className="space-y-1">
            <span className="block font-semibold uppercase tracking-wider text-[10px] text-neutral-500">Primary Phone</span>
            <span className="text-neutral-200">+91 98765-43210</span>
          </div>
          <div className="space-y-1">
            <span className="block font-semibold uppercase tracking-wider text-[10px] text-neutral-500">Citizenship ID</span>
            <span className="text-neutral-200">XXXXXXXX8492 (Verified)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
