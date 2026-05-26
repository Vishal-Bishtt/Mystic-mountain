import React from "react";
import Link from "next/link";
import { Compass, Mail, Phone, MapPin } from "lucide-react";
import { footerNav, mainNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="bg-neutral-950 text-neutral-400 border-t border-white/5 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        {/* Brand Description */}
        <div className="space-y-6">
          <Link href="/" className="flex items-center space-x-2">
            <Compass className="h-6 w-6 text-primary" />
            <span className="font-display text-lg font-medium tracking-widest text-primary uppercase">
              Mystic Mountain
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-neutral-500">
            {siteConfig.description}
          </p>
          <div className="flex items-center space-x-4">
            <a
              href={siteConfig.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-500 hover:text-primary transition-colors"
              aria-label="Instagram"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </a>
            <a
              href={siteConfig.socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-500 hover:text-primary transition-colors"
              aria-label="Facebook"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a
              href={siteConfig.socials.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-500 hover:text-primary transition-colors"
              aria-label="Twitter"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
            </a>
          </div>
        </div>

        {/* Resort Navigation */}
        <div>
          <h4 className="font-display text-sm font-medium uppercase tracking-widest text-neutral-200 mb-6">
            The Resort
          </h4>
          <ul className="space-y-3">
            {footerNav.resort.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm hover:text-primary transition-colors hover:underline decoration-primary/40 underline-offset-4"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Explore Navigation */}
        <div>
          <h4 className="font-display text-sm font-medium uppercase tracking-widest text-neutral-200 mb-6">
            Explore
          </h4>
          <ul className="space-y-3">
            {footerNav.explore.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm hover:text-primary transition-colors hover:underline decoration-primary/40 underline-offset-4"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info & Newsletter */}
        <div className="space-y-6">
          <div>
            <h4 className="font-display text-sm font-medium uppercase tracking-widest text-neutral-200 mb-6">
              Reservations
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start space-x-2">
                <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>{siteConfig.address}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <span>{siteConfig.phone}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <span>{siteConfig.email}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-600">
        <div>
          &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </div>
        <div className="flex items-center space-x-6">
          {footerNav.legal.map((link) => (
            <Link key={link.label} href={link.href} className="hover:text-primary transition-colors">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
export default Footer;
