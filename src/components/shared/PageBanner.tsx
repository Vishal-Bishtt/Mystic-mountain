import React from "react";
import { Container } from "./Container";

interface PageBannerProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
}

export function PageBanner({
  title,
  subtitle,
  backgroundImage = "https://images.unsplash.com/photo-1486873249359-2731bd6dafc7?q=80&w=1600&auto=format&fit=crop", // Elegant default mountain forest image
}: PageBannerProps) {
  return (
    <div className="relative h-[40vh] min-h-[300px] flex items-center justify-center bg-neutral-950 overflow-hidden">
      {/* Background image with parallax overlay effect */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 scale-105 transition-transform duration-1000"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-neutral-950/70" />

      {/* Content wrapper */}
      <Container className="relative z-10 text-center space-y-4">
        <h1 className="font-display text-4xl md:text-6xl font-light tracking-wide text-neutral-100 uppercase">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs md:text-sm uppercase tracking-widest text-primary font-medium max-w-lg mx-auto">
            {subtitle}
          </p>
        )}
      </Container>
    </div>
  );
}
export default PageBanner;
