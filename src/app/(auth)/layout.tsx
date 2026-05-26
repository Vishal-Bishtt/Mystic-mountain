import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Visual Column - Hidden on mobile */}
      <div className="hidden lg:flex relative flex-col justify-between p-12 bg-neutral-950 text-white overflow-hidden">
        {/* Soft atmospheric gradient backdrops */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(197,168,128,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(0,0,0,0.8),#0a0a0a)] z-0" />

        <div className="relative z-10">
          <Link href="/" className="flex items-center space-x-2 text-primary">
            <Compass className="h-6 w-6" />
            <span className="font-display text-lg font-medium tracking-widest uppercase">
              Mystic Mountain
            </span>
          </Link>
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <h2 className="font-display text-4xl leading-tight text-neutral-100 font-light">
            Welcome to the sanctuary of <span className="text-gold-gradient font-normal">peaceful heights</span>.
          </h2>
          <p className="text-sm text-neutral-400 font-light leading-relaxed">
            Register your profile to manage reservation history, book luxury mountain chalets, pre-order wellness spa therapies, and customize your five-star experience.
          </p>
        </div>

        <div className="relative z-10 text-xs text-neutral-500">
          &copy; {new Date().getFullYear()} Mystic Mountain Resort. All rights reserved.
        </div>
      </div>

      {/* Auth Content Column */}
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          {/* Logo visible on mobile only */}
          <div className="flex flex-col items-center justify-center lg:hidden space-y-2">
            <Compass className="h-8 w-8 text-primary" />
            <span className="font-display text-xl font-medium tracking-widest text-primary uppercase">
              Mystic Mountain
            </span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
