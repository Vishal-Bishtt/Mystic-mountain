import React from "react";
import { TrendingUp, RefreshCw } from "lucide-react";

export const metadata = {
  title: "Dynamic Pricing Desk | Mystic Mountain",
  description: "Seasonal rates adjustment desks.",
};

export default function AdminPricingPage() {
  return (
    <div className="space-y-8 animate-fade-in text-neutral-100">
      <div className="flex items-center justify-between border-b border-white/5 pb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-light uppercase tracking-wider">
            Dynamic Rate Pricing
          </h1>
          <p className="text-xs text-neutral-500 font-light">
            Adjust season multipliers, weekend pricing modifiers, and special discount promotions.
          </p>
        </div>
        <button className="bg-neutral-900 border border-white/10 hover:bg-neutral-800 text-neutral-300 text-xs uppercase tracking-widest font-semibold px-4 py-2.5 rounded flex items-center space-x-1.5 transition-colors">
          <RefreshCw className="h-4 w-4" />
          <span>Sync PMS Rates</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-neutral-900 border border-white/5 p-6 rounded-xl space-y-4">
          <div className="flex items-center space-x-2 text-primary">
            <TrendingUp className="h-5 w-5" />
            <h3 className="font-display text-lg font-light text-neutral-200 uppercase tracking-wide">
              Active Peak Seasons
            </h3>
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed font-light">
            Alpine snow peak season (Nov 15 - Feb 15) increases baseline suite rates by 1.35x automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
