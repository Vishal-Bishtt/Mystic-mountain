import React from "react";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";
import { PageBanner } from "@/components/shared/PageBanner";
import { ContactForm } from "@/components/forms/ContactForm";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { siteConfig } from "@/config/site";

export const metadata = {
  title: "Contact Us | Reserve Your Retreat",
  description: "Connect with our guest service team at Mystic Mountain for bookings and inquiries.",
};

export default function ContactPage() {
  return (
    <div>
      <PageBanner
        title="Contact Us"
        subtitle="Connect with Our Luxury Concierge"
        backgroundImage="https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=1600&auto=format&fit=crop"
      />

      <SectionWrapper bg="default">
        <Container className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Information */}
          <div className="lg:col-span-1 space-y-8">
            <div className="space-y-3">
              <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
                Guest Services
              </span>
              <h2 className="font-display text-2xl md:text-3xl font-light">
                Reach out to us
              </h2>
              <p className="text-sm text-muted-foreground font-light leading-relaxed">
                Whether organizing helicopter charters, booking wedding reservations, or customizing in-suite dining plans, our reservation concierge is available 24/7.
              </p>
            </div>

            <div className="space-y-6 text-xs text-muted-foreground">
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <span className="block font-semibold text-foreground uppercase tracking-wide mb-1">Resort Address</span>
                  <span>{siteConfig.address}</span>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Phone className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <span className="block font-semibold text-foreground uppercase tracking-wide mb-1">Reservations Desk</span>
                  <span>{siteConfig.phone}</span>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Mail className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <span className="block font-semibold text-foreground uppercase tracking-wide mb-1">Email Inquiry</span>
                  <span>{siteConfig.email}</span>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Clock className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <span className="block font-semibold text-foreground uppercase tracking-wide mb-1">Desk Hours</span>
                  <span>24 Hours / 7 Days a week</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Form */}
          <div className="lg:col-span-2">
            <ContactForm />
          </div>
        </Container>
      </SectionWrapper>
    </div>
  );
}
