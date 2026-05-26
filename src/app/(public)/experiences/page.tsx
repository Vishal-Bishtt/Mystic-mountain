import React from "react";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { PageBanner } from "@/components/shared/PageBanner";
import { ExperienceCard } from "@/components/shared/ExperienceCard";
import { CTASection } from "@/components/shared/CTASection";

const wellnessExperiences = [
  {
    title: "Soma Ayurvedic Spa & Wellness",
    category: "Wellness",
    description: "Indulge in personalized massage rituals, hot stone heat therapy, and certified herbal remedies led by world-class yogic practitioners.",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=600&auto=format&fit=crop",
    duration: "Daily sessions",
  },
  {
    title: "Mountain Air Vinyasa Yoga",
    category: "Wellness",
    description: "Begin your mornings with sunrise sun salutations on our cantilevered pine terrace hovering over the cloud line.",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=600&auto=format&fit=crop",
    duration: "Daily at 6:30 AM",
  },
];

const diningExperiences = [
  {
    title: "Summit Heights Dining Room",
    category: "Culinary",
    description: "A seasonal tasting menu curated by Michelin-decorated chefs, featuring organic high-altitude herbs and panoramic peaks backdrop.",
    image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=600&auto=format&fit=crop",
    duration: "Dinner 6PM - 10PM",
  },
  {
    title: "Whispering Pines Lounge",
    category: "Culinary",
    description: "Premium single malt scotch whiskeys, vintage champagnes, and custom local herb-infused cocktails beside cozy firepits.",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=600&auto=format&fit=crop",
    duration: "Open until Midnight",
  },
];

const adventureExperiences = [
  {
    title: "Guided Alpine Glacial Trek",
    category: "Adventure",
    description: "Explore hidden evergreen paths and crystal crevasses with our certified alpine mountaineering guides.",
    image: "https://images.unsplash.com/photo-1486873249359-2731bd6dafc7?q=80&w=600&auto=format&fit=crop",
    duration: "Every morning",
  },
  {
    title: "Private Heliport Peaks Tour",
    category: "Adventure",
    description: "Charter a private helicopter flight over the Himalayan ridge lines and enjoy champagne breakfast on a remote snow-capped crest.",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=600&auto=format&fit=crop",
    duration: "By reservation only",
  },
];

export const metadata = {
  title: "Experiences | Luxury Mountain Retreat Excursions",
  description: "Explore our collection of high-altitude fine dining, premium spas, and guided peak adventures.",
};

export default function ExperiencesPage() {
  return (
    <div>
      <PageBanner
        title="Resort Experiences"
        subtitle="Elevated Rituals & Explorations"
        backgroundImage="https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1600&auto=format&fit=crop"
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {wellnessExperiences.map((exp) => (
              <ExperienceCard key={exp.title} {...exp} />
            ))}
          </div>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {diningExperiences.map((exp) => (
              <ExperienceCard key={exp.title} {...exp} />
            ))}
          </div>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {adventureExperiences.map((exp) => (
              <ExperienceCard key={exp.title} {...exp} />
            ))}
          </div>
        </Container>
      </SectionWrapper>

      {/* CTA */}
      <CTASection />
    </div>
  );
}
