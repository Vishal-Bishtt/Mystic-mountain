import React from "react";
import { Star } from "lucide-react";

interface TestimonialCardProps {
  quote: string;
  author: string;
  location: string;
  rating?: number;
}

export function TestimonialCard({
  quote,
  author,
  location,
  rating = 5,
}: TestimonialCardProps) {
  return (
    <div className="bg-card border border-border/40 rounded-lg p-6 md:p-8 space-y-6 flex flex-col justify-between h-full shadow-sm hover:shadow-md transition-shadow">
      {/* Stars */}
      <div className="flex items-center space-x-1">
        {Array.from({ length: rating }).map((_, i) => (
          <Star key={i} className="h-4 w-4 fill-primary text-primary" />
        ))}
      </div>

      {/* Quote */}
      <p className="text-sm font-light leading-relaxed text-muted-foreground italic flex-grow">
        &ldquo;{quote}&rdquo;
      </p>

      {/* Author Details */}
      <div className="border-t border-border/30 pt-4">
        <h4 className="font-display text-sm font-medium text-foreground uppercase tracking-wide">
          {author}
        </h4>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {location}
        </span>
      </div>
    </div>
  );
}
export default TestimonialCard;
