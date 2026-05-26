import React from "react";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { PageBanner } from "@/components/shared/PageBanner";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { connectToDatabase } from "@/lib/db";
import Gallery from "@/models/Gallery";

export const metadata = {
  title: "Gallery | Mystic Mountain Visual Showcase",
  description: "Browse pictures of our luxury mountain chalets, private pool villas, and wellness locations.",
};

export default async function GalleryPage() {
  let bannerImage = "";
  try {
    await connectToDatabase();
    const latest = await Gallery.findOne({}).sort({ createdAt: -1 }).lean();
    bannerImage = latest?.image || "";
  } catch (error) {
    console.error("Failed to load gallery banner image:", error);
  }

  return (
    <div>
      <PageBanner
        title="Visual Gallery"
        subtitle="A Glimpse of Pristine Elegance"
        backgroundImage={bannerImage}
      />

      <SectionWrapper bg="default">
        <Container className="space-y-8">
          <div className="text-center space-y-4 max-w-xl mx-auto border-b border-border/30 pb-6">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
              Visual Tour
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-light">
              Explore the sanctuary with your eyes
            </h2>
            <p className="text-xs text-muted-foreground font-light">
              Click on any media thumbnail to open a high-fidelity diagnostic inspection preview.
            </p>
          </div>

          {/* Dynamic Grid Layout */}
          <GalleryGrid />
        </Container>
      </SectionWrapper>
    </div>
  );
}
