import React from "react";
import Link from "next/link";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { SearchBar } from "@/components/booking/SearchBar";
import { RoomCard } from "@/components/rooms/RoomCard";
import { ExperienceCard } from "@/components/shared/ExperienceCard";
import { TestimonialCard } from "@/components/shared/TestimonialCard";
import { CTASection } from "@/components/shared/CTASection";

// Mock Data for layout displays
const featuredRooms = [
  {
    name: "Valley View Vista Suite",
    slug: "valley-view-vista-suite",
    type: "suite" as const,
    pricePerNight: 24000,
    capacity: 2,
    size: 550,
    images: ["https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=600&auto=format&fit=crop"],
  },
  {
    name: "Mystic Peak Private Villa",
    slug: "mystic-peak-private-villa",
    type: "villa" as const,
    pricePerNight: 48000,
    capacity: 4,
    size: 950,
    images: ["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=600&auto=format&fit=crop"],
  },
  {
    name: "Alpen Sky Penthouse",
    slug: "alpen-sky-penthouse",
    type: "penthouse" as const,
    pricePerNight: 75000,
    capacity: 6,
    size: 1400,
    images: ["https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=600&auto=format&fit=crop"],
  },
];

const homeExperiences = [
  {
    title: "Soma Ayurvedic Spa & Wellness",
    category: "Wellness",
    description: "Indulge in personalized massage rituals, hot stone heat therapy, and certified herbal remedies led by world-class yogic practitioners.",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=600&auto=format&fit=crop",
    duration: "Daily sessions",
  },
  {
    title: "Summit Heights Dining Room",
    category: "Culinary",
    description: "A seasonal tasting menu curated by Michelin-decorated chefs, featuring organic high-altitude herbs and panoramic peaks backdrop.",
    image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=600&auto=format&fit=crop",
    duration: "Dinner 6PM - 10PM",
  },
  {
    title: "Guided Alpine Glacial Trek",
    category: "Adventure",
    description: "Explore hidden evergreen paths and crystal crevasses with our certified alpine mountaineering guides.",
    image: "https://images.unsplash.com/photo-1486873249359-2731bd6dafc7?q=80&w=600&auto=format&fit=crop",
    duration: "Every morning",
  },
];

const guestReviews = [
  {
    quote: "A sanctuary of unparalleled peace. Waking up to the silent peaks in a warm heated chalet is an experience we will cherish forever.",
    author: "Eleanor Vance",
    location: "London, UK",
  },
  {
    quote: "The attention to detail is remarkable. From the helicopter transfers to the private ayurvedic spa, Mystic Mountain sets a new benchmark for five-star hospitality.",
    author: "Vikram Malhotra",
    location: "Mumbai, India",
  },
  {
    quote: "The summit dining tasting menu was an absolute masterpiece. An exquisite fusion of regional Himalayan flavors and high-end French gastronomy.",
    author: "Clara Dupont",
    location: "Paris, France",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-0">
      {/* 1. Hero Section */}
      <section className="relative h-[95vh] flex items-center justify-center bg-neutral-950 overflow-hidden">
        {/* Background Video/Image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-50 scale-105"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1600&auto=format&fit=crop')`,
          }}
        />
        {/* Soft Radial Ambient Lighting */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-neutral-950/40 to-neutral-950" />

        {/* Hero Content */}
        <Container className="relative z-10 text-center space-y-6 max-w-4xl px-6">
          <span className="text-[10px] md:text-xs uppercase tracking-widest text-primary font-bold animate-pulse-slow">
            Bespoke High-Altitude Sanctuary
          </span>
          <h1 className="font-display text-5xl md:text-8xl font-extralight tracking-wide leading-none text-neutral-100 uppercase">
            A Sanctuary of <br />
            <span className="text-gold-gradient font-light">Peaceful Heights</span>
          </h1>
          <p className="text-xs md:text-sm text-neutral-300 font-light tracking-wide max-w-lg mx-auto leading-relaxed">
            Re-discover harmony within the clouds. Tucked away in pristine pine heights, Mystic Mountain is an exclusive collection of luxury suites and private wellness cabins.
          </p>
          <div className="pt-6">
            <Link
              href="/stay"
              className="border border-primary hover:bg-primary hover:text-primary-foreground text-primary text-xs uppercase tracking-widest px-8 py-3.5 rounded-sm font-semibold transition-all duration-300 hover:shadow-lg"
            >
              Discover Our Chalets
            </Link>
          </div>
        </Container>
      </section>

      {/* 2. Floating Search Bar Widget */}
      <div className="relative -mt-16 z-20 px-6">
        <SearchBar />
      </div>

      {/* 3. Welcome / Intro Section */}
      <SectionWrapper bg="default">
        <Container className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
              The Mystic Mountain Standard
            </span>
            <h2 className="font-display text-3xl md:text-5xl font-light leading-tight">
              Where luxury floats above <br />
              the alpine mist
            </h2>
            <p className="text-sm text-muted-foreground font-light leading-relaxed">
              Every detail at Mystic Mountain is curated to restore balance. Enjoy heated private infinity pools, panoramic terraces looking out to eternal snow peaks, and personalized hospitality managed by your dedicated concierge.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="text-xs uppercase tracking-widest text-primary hover:text-primary/80 font-bold underline underline-offset-4 decoration-primary/40"
              >
                Our Heritage & Story &rarr;
              </Link>
            </div>
          </div>

          <div className="relative h-96 rounded-xl overflow-hidden shadow-2xl border border-border/20">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=800&auto=format&fit=crop')`,
              }}
            />
          </div>
        </Container>
      </SectionWrapper>

      {/* 4. Featured Accommodations */}
      <SectionWrapper bg="muted">
        <Container className="space-y-12">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
              Accommodations
            </span>
            <h2 className="font-display text-3xl md:text-5xl font-light">
              Suites, Villas & Penthouse
            </h2>
            <p className="text-sm text-muted-foreground font-light leading-relaxed">
              Handcrafted stone design, floor-to-ceiling peak views, and cozy open fireplaces.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredRooms.map((room) => (
              <React.Suspense key={room.slug} fallback={<div className="h-[400px] bg-card animate-pulse rounded-lg border border-border/20" />}>
                <RoomCard room={room} />
              </React.Suspense>
            ))}
          </div>
        </Container>
      </SectionWrapper>

      {/* 5. Luxury Experiences */}
      <SectionWrapper bg="default">
        <Container className="space-y-12">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
              Curated Escapes
            </span>
            <h2 className="font-display text-3xl md:text-5xl font-light">
              High-Altitude Experiences
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {homeExperiences.map((exp) => (
              <ExperienceCard key={exp.title} {...exp} />
            ))}
          </div>
        </Container>
      </SectionWrapper>

      {/* 6. Guest Testimonials */}
      <SectionWrapper bg="cream">
        <Container className="space-y-12">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
              Testimonials
            </span>
            <h2 className="font-display text-3xl md:text-5xl font-light">
              Voices of Quiet Luxury
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {guestReviews.map((rev) => (
              <TestimonialCard key={rev.author} {...rev} />
            ))}
          </div>
        </Container>
      </SectionWrapper>

      {/* 7. Call To Action Banner */}
      <CTASection />
    </div>
  );
}
