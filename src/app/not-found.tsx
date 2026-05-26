import React from "react";
import Link from "next/link";
import { Compass, ChevronRight } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";

export const metadata = {
  title: "Sanctuary Not Found | Mystic Mountain Resort",
  description: "The requested path has drifted out of view.",
};

export default function NotFound() {
  return (
    <SectionWrapper bg="muted" className="min-h-screen flex items-center justify-center font-sans relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,168,128,0.07)_0%,transparent_70%)] pointer-events-none" />

      <Container className="max-w-md mx-auto text-center space-y-8 relative z-10 px-6">
        <div className="space-y-4">
          <div className="h-16 w-16 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mx-auto text-primary animate-pulse">
            <Compass className="h-8 w-8 stroke-[1.25]" />
          </div>
          <h1 className="font-display text-7xl md:text-8xl font-extralight tracking-widest text-primary/80">
            404
          </h1>
          <h2 className="font-display text-lg uppercase tracking-widest text-neutral-200 font-light">
            Sanctuary Not Found
          </h2>
          <p className="text-xs text-neutral-500 font-light leading-relaxed max-w-xs mx-auto">
            The peak path you requested has drifted out of view, or remains hidden in the misty heights of the mountains.
          </p>
        </div>

        <div className="pt-2 flex flex-col gap-3 max-w-xs mx-auto">
          <Link
            href="/"
            className="w-full bg-primary hover:bg-primary/95 text-primary-foreground text-xs uppercase tracking-widest font-semibold py-3.5 rounded transition-all flex items-center justify-center gap-1.5"
          >
            <span>Return to Sanctuary</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/stay"
            className="w-full border border-white/10 hover:bg-neutral-900 text-neutral-300 text-xs uppercase tracking-widest font-light py-3.5 rounded transition-all"
          >
            Explore Stay Suites
          </Link>
        </div>
      </Container>
    </SectionWrapper>
  );
}
