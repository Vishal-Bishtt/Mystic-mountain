import React from "react";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { PageBanner } from "@/components/shared/PageBanner";
import { ExperienceCard } from "@/components/shared/ExperienceCard";
import { CTASection } from "@/components/shared/CTASection";
import { connectToDatabase } from "@/lib/db";
import Gallery from "@/models/Gallery";

export const metadata = {
  title: "Experiences | Luxury Mountain Retreat Excursions",
  description: "Explore our collection of high-altitude fine dining, premium spas, and guided peak adventures.",
};

export default async function ExperiencesPage() {
  let galleryImages: string[] = [];
  let bannerImage = "";

  try {
    await connectToDatabase();
    const items = await Gallery.find({}).sort({ createdAt: -1 }).lean();
    galleryImages = items.map((item) => item.image).filter(Boolean);
    bannerImage = galleryImages[0] || "";
  } catch (error) {
    console.error("Failed to load experience images:", error);
  }

  const imageFor = (index: number) => galleryImages[index] || "";

  const wellnessExperiences = [
    {
      title: "Soma Ayurvedic Spa & Wellness",
      category: "Wellness",
      description: "Indulge in personalized massage rituals, hot stone heat therapy, and certified herbal remedies led by world-class yogic practitioners.",
      image: imageFor(0),
      duration: "Daily sessions",
    },
    {
      title: "Mountain Air Vinyasa Yoga",
      category: "Wellness",
      description: "Begin your mornings with sunrise sun salutations on our cantilevered pine terrace hovering over the cloud line.",
      image: imageFor(1),
      duration: "Daily at 6:30 AM",
    },
  ].filter((item) => item.image);

  const diningExperiences = [
    {
      title: "Summit Heights Dining Room",
      category: "Culinary",
      description: "A seasonal tasting menu curated by Michelin-decorated chefs, featuring organic high-altitude herbs and panoramic peaks backdrop.",
      image: imageFor(2),
      duration: "Dinner 6PM - 10PM",
    },
    {
      title: "Whispering Pines Lounge",
      category: "Culinary",
      description: "Premium single malt scotch whiskeys, vintage champagnes, and custom local herb-infused cocktails beside cozy firepits.",
      image: imageFor(3),
      duration: "Open until Midnight",
    },
  ].filter((item) => item.image);

  const adventureExperiences = [
    {
      title: "Guided Alpine Glacial Trek",
      category: "Adventure",
      description: "Explore hidden evergreen paths and crystal crevasses with our certified alpine mountaineering guides.",
      image: imageFor(4),
      duration: "Every morning",
    },
    {
      title: "Private Heliport Peaks Tour",
      category: "Adventure",
      description: "Charter a private helicopter flight over the Himalayan ridge lines and enjoy champagne breakfast on a remote snow-capped crest.",
      image: imageFor(5),
      duration: "By reservation only",
    },
  ].filter((item) => item.image);
  return (
    <div>
      <PageBanner
        title="Resort Experiences"
        subtitle="Elevated Rituals & Explorations"
        backgroundImage={bannerImage}
      />

      {/* Wellness Section */}
      <SectionWrapper bg="default">
        <Container className="space-y-12">
          <div className="max-w-xl space-y-3">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
              Restoration & Peace
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-light">
              Wellness & Spa Sanctuaries
            </h2>
            <p className="text-sm text-muted-foreground font-light leading-relaxed">
              Heal mind and body through custom wellness programs built around ancient ayurvedic techniques and alpine freshness.
            </p>
          </div>

          {wellnessExperiences.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border/40 bg-card/20 py-12 text-center text-xs uppercase tracking-widest text-muted-foreground">
              No wellness imagery is available yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {wellnessExperiences.map((exp) => (
                <ExperienceCard key={exp.title} {...exp} />
              ))}
            </div>
          )}
        </Container>
      </SectionWrapper>

      {/* Dining Section */}
      <SectionWrapper bg="muted">
        <Container className="space-y-12">
          <div className="max-w-xl space-y-3">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
              Culinary Artistry
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-light">
              Fine Alpine Gastronomy
            </h2>
            <p className="text-sm text-muted-foreground font-light leading-relaxed">
              Taste culinary creations built on wild local ingredients, organic gardens, and global cooking styles.
            </p>
          </div>

          {diningExperiences.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border/40 bg-card/20 py-12 text-center text-xs uppercase tracking-widest text-muted-foreground">
              No dining imagery is available yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {diningExperiences.map((exp) => (
                <ExperienceCard key={exp.title} {...exp} />
              ))}
            </div>
          )}
        </Container>
      </SectionWrapper>

      {/* Adventure Section */}
      <SectionWrapper bg="default">
        <Container className="space-y-12">
          <div className="max-w-xl space-y-3">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
              Excursions & Climbs
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-light">
              Guided Mountain Escapes
            </h2>
          </div>

          {adventureExperiences.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border/40 bg-card/20 py-12 text-center text-xs uppercase tracking-widest text-muted-foreground">
              No adventure imagery is available yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {adventureExperiences.map((exp) => (
                <ExperienceCard key={exp.title} {...exp} />
              ))}
            </div>
          )}
        </Container>
      </SectionWrapper>

      {/* CTA */}
      <CTASection />
    </div>
  );
}
