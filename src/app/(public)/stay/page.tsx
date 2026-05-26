import React from "react";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { PageBanner } from "@/components/shared/PageBanner";
import { RoomCard } from "@/components/rooms/RoomCard";
import { connectToDatabase } from "@/lib/db";
import Room from "@/models/Room";

export const metadata = {
  title: "Rooms & Suites | Luxury Mountain Accommodations",
  description: "Browse our hand-selected luxury chalet suites, private villas, and penthouses at Mystic Mountain.",
};

export default async function StayPage() {
  let rooms: any[] = [];
  try {
    await connectToDatabase();
    rooms = await Room.find({}).lean();
  } catch (error) {
    console.error("Failed to load rooms from database:", error);
  }

  const displayRooms = rooms && rooms.length > 0 ? JSON.parse(JSON.stringify(rooms)) : [];
  const bannerImage = displayRooms[0]?.images?.[0] || "";

  return (
    <div>
      <PageBanner
        title="Rooms & Suites"
        subtitle="Unparalleled Comfort Above the Mist"
        backgroundImage={bannerImage}
      />

      <SectionWrapper bg="default">
        <Container className="space-y-12">
          {/* Section Description */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/30 pb-8">
            <div className="max-w-xl space-y-3">
              <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
                Luxury Accommodations
              </span>
              <h2 className="font-display text-2xl md:text-3xl font-light">
                Tailored sanctuaries for quiet introspection
              </h2>
            </div>
            <div className="flex items-center space-x-4 text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              <span>Filter:</span>
              <button className="text-primary hover:text-primary transition-colors">All</button>
              <button className="hover:text-primary transition-colors">Suites</button>
              <button className="hover:text-primary transition-colors">Villas</button>
            </div>
          </div>

          {/* Rooms Grid */}
          {displayRooms.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border/40 bg-card/20 py-16 text-center text-xs uppercase tracking-widest text-muted-foreground">
              No rooms are available right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayRooms.map((room: any) => (
                <React.Suspense key={room.slug} fallback={<div className="h-[400px] bg-card animate-pulse rounded-lg border border-border/20" />}>
                  <RoomCard room={room} />
                </React.Suspense>
              ))}
            </div>
          )}
        </Container>
      </SectionWrapper>
    </div>
  );
}
