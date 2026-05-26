import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, Check } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { IRoom } from "@/models/Room";

import { connectToDatabase } from "@/lib/db";
import Room from "@/models/Room";
import { notFound } from "next/navigation";

// Load function
const getRoomDetails = async (slug: string) => {
  try {
    await connectToDatabase();
    const room = await Room.findOne({ slug }).lean();
    if (room) {
      return JSON.parse(JSON.stringify(room));
    }
  } catch (error) {
    console.error("Failed to load room details from database:", error);
  }

  return null;
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const room = await getRoomDetails(id);
  if (!room) {
    return {
      title: "Room Not Found | Mystic Mountain Resort",
      description: "The requested room could not be found.",
    };
  }
  const baseUrl = process.env.NEXTAUTH_URL || "https://mysticmountain.resort";
  const canonicalUrl = `${baseUrl}/stay/${id}`;

  return {
    title: `${room.name} | Mystic Mountain Resort`,
    description: room.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${room.name} | Mystic Mountain Resort`,
      description: room.description,
      url: canonicalUrl,
      siteName: "Mystic Mountain Resort",
      images: [
        {
          url: room.images[0],
          width: 800,
          height: 600,
          alt: room.name,
        },
      ],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${room.name} | Mystic Mountain Resort`,
      description: room.description,
      images: [room.images[0]],
    },
  };
}

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const search = await searchParams;
  const room = await getRoomDetails(id);
  if (!room) {
    notFound();
  }

  // Construct back link carrying query parameters
  const queryStr = new URLSearchParams(search as Record<string, string>).toString();
  const backLink = `/stay${queryStr ? `?${queryStr}` : ""}`;

  const roomSchema = {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    "name": room.name,
    "description": room.description,
    "numberOfAccommodationUnits": 1,
    "occupancy": {
      "@type": "QuantitativeValue",
      "value": room.capacity,
      "unitText": "person",
    },
    "bed": {
      "@type": "BedSpecification",
      "numberOfBeds": 1,
      "type": room.bedType,
    },
    "amenityFeature": room.amenities.map((name: string) => ({
      "@type": "LocationFeatureSpecification",
      "name": name,
      "value": true,
    })),
  };

  return (
    <div className="py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(roomSchema) }}
      />
      <Container className="space-y-6">
        {/* Back Link */}
        <Link
          href={backLink}
          className="inline-flex items-center space-x-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to Suites</span>
        </Link>

        {/* Room Header Title */}
        <div className="space-y-2">
          <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
            {room.type}
          </span>
          <h1 className="font-display text-3xl md:text-5xl font-light text-foreground">
            {room.name}
          </h1>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative h-96 md:h-[450px] bg-neutral-900 overflow-hidden rounded-xl border border-border/20">
            <Image
              src={room.images[0]}
              alt={room.name}
              fill
              className="object-cover"
              sizes="(max-w-1024px) 100vw, 66vw"
              priority
            />
          </div>
          <div className="relative h-48 md:h-[450px] bg-neutral-900 overflow-hidden rounded-xl border border-border/20">
            <Image
              src={room.images[1] || room.images[0]}
              alt={room.name}
              fill
              className="object-cover"
              sizes="(max-w-1024px) 100vw, 33vw"
            />
          </div>
        </div>

        {/* Info & Booking Widget Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8">
          {/* Room details */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-light text-foreground">
                About the Suite
              </h2>
              <p className="text-sm text-muted-foreground font-light leading-relaxed">
                {room.description}
              </p>
              <p className="text-sm text-muted-foreground font-light leading-relaxed">
                {room.summary}
              </p>
            </div>

            {/* Room Features details */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 border-y border-border/30 py-6 text-xs text-muted-foreground">
              <div className="space-y-1">
                <span className="block font-semibold uppercase tracking-wider text-[10px] text-foreground">Capacity</span>
                <span>Up to {room.capacity} guests</span>
              </div>
              <div className="space-y-1">
                <span className="block font-semibold uppercase tracking-wider text-[10px] text-foreground">Room Size</span>
                <span>{room.size} sq ft</span>
              </div>
              <div className="space-y-1">
                <span className="block font-semibold uppercase tracking-wider text-[10px] text-foreground">Bed Setup</span>
                <span>{room.bedType}</span>
              </div>
            </div>

            {/* Amenities Checklist */}
            <div className="space-y-4">
              <h3 className="font-display text-xl font-light text-foreground">
                Resort Amenities Included
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {room.amenities.map((amenity: string) => (
                  <div key={amenity} className="flex items-center space-x-3 text-xs text-muted-foreground">
                    <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shrink-0">
                      <Check className="h-3 w-3" />
                    </div>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Floating Booking Widget */}
          <div>
            <React.Suspense fallback={<div className="h-96 bg-card animate-pulse rounded-xl border border-border/20" />}>
              <BookingWidget room={room as unknown as Partial<IRoom>} />
            </React.Suspense>
          </div>
        </div>
      </Container>
    </div>
  );
}
