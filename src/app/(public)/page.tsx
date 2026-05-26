import React from "react";
import Link from "next/link";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { SearchBar } from "@/components/booking/SearchBar";
import { RoomCard } from "@/components/rooms/RoomCard";
import { ExperienceCard } from "@/components/shared/ExperienceCard";
import { TestimonialCard } from "@/components/shared/TestimonialCard";
import { CTASection } from "@/components/shared/CTASection";
import { connectToDatabase } from "@/lib/db";
import Room from "@/models/Room";
import Gallery from "@/models/Gallery";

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

export default async function HomePage() {
  let rooms: any[] = [];
  let galleryImages: string[] = [];

  try {
    await connectToDatabase();
    rooms = await Room.find({}).sort({ createdAt: -1 }).limit(3).lean();
    const galleryItems = await Gallery.find({}).sort({ createdAt: -1 }).lean();
    galleryImages = galleryItems.map((item) => item.image).filter(Boolean);
  } catch (error) {
    console.error("Failed to load home page data:", error);
  }

  const featuredRooms = rooms.length > 0 ? JSON.parse(JSON.stringify(rooms)) : [];
  const heroImage = galleryImages[0] || featuredRooms[0]?.images?.[0] || "";
  const welcomeImage = galleryImages[1] || featuredRooms[1]?.images?.[0] || heroImage;

  const experienceImages = galleryImages.length > 0
    ? galleryImages
    : featuredRooms.flatMap((room: any) => room.images || []);

  const homeExperiences = [
    {
      title: "Soma Ayurvedic Spa & Wellness",
      category: "Wellness",
      description: "Indulge in personalized massage rituals, hot stone heat therapy, and certified herbal remedies led by world-class yogic practitioners.",
      image: experienceImages[0] || "",
      duration: "Daily sessions",
    },
    {
      title: "Summit Heights Dining Room",
      category: "Culinary",
      description: "A seasonal tasting menu curated by Michelin-decorated chefs, featuring organic high-altitude herbs and panoramic peaks backdrop.",
      image: experienceImages[1] || "",
      duration: "Dinner 6PM - 10PM",
    },
    {
      title: "Guided Alpine Glacial Trek",
      category: "Adventure",
      description: "Explore hidden evergreen paths and crystal crevasses with our certified alpine mountaineering guides.",
      image: experienceImages[2] || "",
      duration: "Every morning",
    },
  ].filter((exp) => exp.image);

  return (
    <div className="space-y-0">
      {/* 1. Hero Section */}
      <section className="relative h-[95vh] flex items-center justify-center bg-neutral-950 overflow-hidden">
        {/* Background Video/Image */}
        {heroImage && (
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-50 scale-105"
            style={{
              backgroundImage: `url('${heroImage}')`,
            }}
          />
        )}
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
            {welcomeImage && (
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url('${welcomeImage}')`,
                }}
              />
            )}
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

          {featuredRooms.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border/40 bg-card/20 py-16 text-center text-xs uppercase tracking-widest text-muted-foreground">
              No featured rooms available right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredRooms.map((room: any) => (
                <React.Suspense key={room.slug} fallback={<div className="h-[400px] bg-card animate-pulse rounded-lg border border-border/20" />}>
                  <RoomCard room={room} />
                </React.Suspense>
              ))}
            </div>
          )}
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

          {homeExperiences.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border/40 bg-card/20 py-16 text-center text-xs uppercase tracking-widest text-muted-foreground">
              No experience imagery is available right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {homeExperiences.map((exp) => (
                <ExperienceCard key={exp.title} {...exp} />
              ))}
            </div>
          )}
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
