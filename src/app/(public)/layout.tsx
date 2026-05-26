import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      {/* Spacer to push content below the absolute/fixed navbar */}
      <main className="flex-grow pt-[73px] md:pt-[89px]">
        {children}
      </main>
      <Footer />
    </div>
  );
}
