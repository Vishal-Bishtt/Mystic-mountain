"use client";

import React, { useState, useEffect } from "react";
import { GalleryCard } from "@/components/shared/GalleryCard";
import { Loader2 } from "lucide-react";

interface GalleryItem {
  _id: string;
  image: string;
  title: string;
  category: string;
}

const CATEGORIES = [
  { value: "all", label: "All Showcase" },
  { value: "suites", label: "Suites" },
  { value: "villas", label: "Villas" },
  { value: "deluxe", label: "Deluxe Rooms" },
  { value: "wellness", label: "Wellness & Spa" },
  { value: "dining", label: "Dining" },
  { value: "outdoors", label: "Outdoors" },
];

export function GalleryGrid() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await fetch("/api/gallery");
        const data = await res.json();
        if (data.success) {
          setItems(data.data);
        }
      } catch (error) {
        console.error("Error loading gallery:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  // Filter items
  const filteredItems = items.filter((item) => {
    if (activeCategory === "all") return true;
    
    // Normalize categories to match lowercase trim keys (e.g. "suites" / "villas")
    const itemCat = item.category?.toLowerCase().trim() || "";
    
    // Map human-friendly sub-categories to keys if needed
    if (activeCategory === "deluxe") {
      return itemCat.includes("deluxe");
    }
    return itemCat === activeCategory;
  });

  return (
    <div className="space-y-8">
      {/* Categories Tabs Filter Menu */}
      <div className="flex flex-wrap justify-center gap-2 border-b border-border/10 pb-6">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-4 py-2 text-[10px] uppercase tracking-widest rounded-full transition-all duration-300 font-medium ${
                isActive
                  ? "bg-primary text-primary-foreground font-semibold shadow-md"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="aspect-video w-full rounded bg-neutral-900 border border-white/5 animate-pulse flex items-center justify-center text-neutral-700"
            >
              <Loader2 className="h-4 w-4 animate-spin text-neutral-500" />
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground text-xs uppercase tracking-widest border border-dashed border-border/30 rounded-xl bg-card/20">
          No visual assets listed under this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <GalleryCard
              key={item._id}
              image={item.image}
              title={item.title}
              category={item.category.toUpperCase()}
            />
          ))}
        </div>
      )}
    </div>
  );
}
