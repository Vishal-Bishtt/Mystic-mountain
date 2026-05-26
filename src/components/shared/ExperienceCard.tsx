"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Calendar } from "lucide-react";

interface ExperienceCardProps {
  title: string;
  category: string;
  description: string;
  image: string;
  duration?: string;
}

export function ExperienceCard({
  title,
  category,
  description,
  image,
  duration,
}: ExperienceCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group relative h-96 overflow-hidden rounded-lg border border-border/40 bg-neutral-900 text-white shadow-md"
    >
      {/* Background Image with Dark Gradient overlay */}
      <Image
        src={image}
        alt={title}
        fill
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 opacity-60"
        sizes="(max-w-768px) 100vw, 33vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10" />

      {/* Content */}
      <div className="absolute inset-x-0 bottom-0 p-6 z-20 space-y-3 flex flex-col justify-end h-full">
        <span className="text-[9px] uppercase tracking-widest text-primary font-bold">
          {category}
        </span>
        <h3 className="font-display text-2xl font-light tracking-wide">{title}</h3>
        <p className="text-xs text-neutral-300 font-light leading-relaxed opacity-0 max-h-0 overflow-hidden group-hover:opacity-100 group-hover:max-h-24 transition-all duration-500 ease-in-out">
          {description}
        </p>
        {duration && (
          <div className="flex items-center space-x-1 text-[10px] text-neutral-400 font-medium">
            <Calendar className="h-3 w-3" />
            <span>{duration}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
export default ExperienceCard;
