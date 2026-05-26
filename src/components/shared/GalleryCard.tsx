"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Eye } from "lucide-react";
import { useModal } from "@/context/ModalContext";

interface GalleryCardProps {
  image: string;
  title: string;
  category: string;
}

export function GalleryCard({ image, title, category }: GalleryCardProps) {
  const { openModal } = useModal();

  const handleZoom = () => {
    openModal(
      <div className="flex flex-col space-y-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-neutral-900 border border-white/5">
          <Image src={image} alt={title} fill className="object-cover" size-priority="true" />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
            {category}
          </span>
          <h3 className="font-display text-lg text-neutral-100 font-light">{title}</h3>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      onClick={handleZoom}
      className="group relative aspect-square overflow-hidden rounded-lg border border-border/40 cursor-pointer shadow-sm"
    >
      <Image
        src={image}
        alt={title}
        fill
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        sizes="(max-w-768px) 100vw, 25vw"
      />
      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-neutral-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center space-y-2 z-10 text-white">
        <Eye className="h-6 w-6 text-primary animate-pulse" />
        <span className="text-[10px] uppercase tracking-widest font-semibold text-neutral-100">
          View Detail
        </span>
      </div>
    </motion.div>
  );
}
export default GalleryCard;
