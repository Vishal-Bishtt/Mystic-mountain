import React from "react";
import Link from "next/link";
import { Container } from "./Container";

interface CTASectionProps {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonHref?: string;
}

export function CTASection({
  title = "Begin your journey into tranquility",
  subtitle = "Secure your reservation at Mystic Mountain today and unlock premium guest benefits, including complimentary spa therapy sessions and airport transfers.",
  buttonText = "Reserve Your Stay",
  buttonHref = "/stay",
}: CTASectionProps) {
  return (
    <div className="relative py-24 bg-neutral-950 text-neutral-100 border-t border-white/5 overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,168,128,0.08),transparent_70%)]" />

      <Container className="relative z-10 text-center max-w-3xl space-y-8">
        <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
          Exclusive Luxury Retreat
        </span>
        <h2 className="font-display text-3xl md:text-5xl font-light tracking-wide leading-tight">
          {title}
        </h2>
        <p className="text-sm text-neutral-400 font-light leading-relaxed max-w-xl mx-auto">
          {subtitle}
        </p>
        <div className="pt-4">
          <Link
            href={buttonHref}
            className="inline-block bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest font-semibold px-8 py-3.5 rounded-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/20"
          >
            {buttonText}
          </Link>
        </div>
      </Container>
    </div>
  );
}
export default CTASection;
