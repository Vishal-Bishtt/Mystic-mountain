import React from "react";
import { Settings, Save } from "lucide-react";

export const metadata = {
  title: "Resort Controls Settings | Mystic Mountain",
  description: "Administrative console global settings controls.",
};

export default function AdminSettingsPage() {
  return (
    <div className="space-y-8 animate-fade-in text-neutral-100">
      <div className="flex items-center justify-between border-b border-white/5 pb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-light uppercase tracking-wider">
            Resort Configuration
          </h1>
          <p className="text-xs text-neutral-500 font-light">
            Set global operations guidelines, check-in thresholds, and contact records.
          </p>
        </div>
        <button className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest font-semibold px-4 py-2.5 rounded flex items-center space-x-1.5 transition-colors">
          <Save className="h-4 w-4" />
          <span>Save Changes</span>
        </button>
      </div>

      <div className="bg-neutral-900 border border-white/5 p-6 rounded-xl space-y-6">
        <h3 className="font-display text-lg font-light text-neutral-200 border-b border-white/5 pb-3 flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Operations Parameters
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-neutral-400 font-light">
          <div className="space-y-1">
            <span className="block font-semibold uppercase tracking-wider text-[10px] text-neutral-500">Standard Check-In Hour</span>
            <input type="text" className="w-full bg-neutral-950 border border-white/10 rounded p-2.5 outline-none text-neutral-200" defaultValue="14:00 PM" />
          </div>
          <div className="space-y-1">
            <span className="block font-semibold uppercase tracking-wider text-[10px] text-neutral-500">Standard Check-Out Hour</span>
            <input type="text" className="w-full bg-neutral-950 border border-white/10 rounded p-2.5 outline-none text-neutral-200" defaultValue="11:00 AM" />
          </div>
        </div>
      </div>
    </div>
  );
}
