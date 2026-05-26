"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Users, Maximize, ArrowRight } from "lucide-react";
import { IRoom } from "@/models/Room";

interface RoomCardProps {
  room: Partial<IRoom>;
}

export function RoomCard({ room }: RoomCardProps) {
  const searchParams = useSearchParams();
  const searchStr = searchParams.toString();
  const {
    name = "Deluxe Pine Suite",
    slug = "deluxe-pine-suite",
    type = "suite",
    pricePerNight = 18000,
    capacity = 2,
    size = 450,
    images = [],
  } = room;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5 }}
      className="group bg-card border border-border/40 overflow-hidden rounded-lg shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col h-full"
    >
      {/* Image container with zoom hover */}
      <div className="relative h-64 w-full overflow-hidden bg-neutral-800">
        {images[0] ? (
          <Image
            src={images[0]}
            alt={name}
            fill
            sizes="(max-w-768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            priority={false}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-widest text-neutral-500">
            Image Unavailable
          </div>
        )}
        {/* Price tag */}
        <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-sm px-3 py-1.5 rounded-sm border border-border/40 text-xs font-semibold uppercase tracking-wider text-primary">
          ₹{pricePerNight.toLocaleString()}/Night
        </div>
      </div>

      {/* Details container */}
      <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <span className="text-[9px] uppercase tracking-widest text-primary font-bold">
            {type}
          </span>
          <h3 className="font-display text-xl font-light text-foreground group-hover:text-primary transition-colors">
            {name}
          </h3>
        </div>

        {/* Room Specs */}
        <div className="flex items-center space-x-6 text-xs text-muted-foreground border-y border-border/30 py-3">
          <div className="flex items-center space-x-1.5">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span>{capacity} Guests</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Maximize className="h-3.5 w-3.5 text-primary" />
            <span>{size} sq ft</span>
          </div>
        </div>

        {/* Navigation Action */}
        <div className="pt-2">
          <Link
            href={`/stay/${slug}${searchStr ? `?${searchStr}` : ""}`}
            className="flex items-center justify-between text-xs uppercase tracking-widest font-semibold text-foreground hover:text-primary transition-colors group/link"
          >
            <span>Explore Suite</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
export default RoomCard;
