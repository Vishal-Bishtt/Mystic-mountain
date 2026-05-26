import React from "react";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { PageBanner } from "@/components/shared/PageBanner";
import { CTASection } from "@/components/shared/CTASection";

export const metadata = {
  title: "About Us | Our Story & Heritage",
  description: "Learn about the foundation and design principles of Mystic Mountain Resort.",
};

export default function AboutPage() {
  return (
    <div>
      <PageBanner
        title="Our Story"
        subtitle="Heritage of Elevated Serenity"
        backgroundImage="https://images.unsplash.com/photo-1486873249359-2731bd6dafc7?q=80&w=1600&auto=format&fit=crop"
      />

      {/* The Vision Section */}
      <SectionWrapper bg="default">
        <Container className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
              The Vision
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-light">
              Crafted in collaboration with nature
            </h2>
            <p className="text-sm text-muted-foreground font-light leading-relaxed">
              Founded in 2012, Mystic Mountain was envisioned as a sanctuary that floats above the busy modern landscape. Our building architecture mimics local mountain ridges, using local timber, stone masonry, and organic thermal isolation to ensure the resort fits seamlessly with the delicate Himalayan ecosystems.
            </p>
            <p className="text-sm text-muted-foreground font-light leading-relaxed">
              Over the last decade, we have established ourselves as India&apos;s premier luxury wellness destination, catering to visitors who seek high-end comfort combined with quiet, mindful nature experiences.
            </p>
          </div>
          <div className="relative h-96 rounded-xl overflow-hidden shadow-lg border border-border/20">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800&auto=format&fit=crop')`,
              }}
            />
          </div>
        </Container>
      </SectionWrapper>

      {/* Sustainability Section */}
      <SectionWrapper bg="muted">
        <Container className="max-w-3xl text-center space-y-6">
          <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
            Quiet Conservation
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-light">
            Our Commitment to Sustainability
          </h2>
          <p className="text-sm text-muted-foreground font-light leading-relaxed">
            At Mystic Mountain, luxury and ecology go hand in hand. 100% of our heating is powered by geothermal energy sources. We eliminate single-use plastics completely across all suites, filter pristine alpine spring water in-house, and run organic zero-waste farming systems that supply our dining room.
          </p>
        </Container>
      </SectionWrapper>

      {/* CTA */}
      <CTASection />
    </div>
  );
}
