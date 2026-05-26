"use client";

import React, { useEffect } from "react";
import { AlertOctagon, RotateCcw } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionWrapper } from "@/components/shared/SectionWrapper";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log exception telemetry
    console.error("Global boundary catch:", error);
  }, [error]);

  return (
    <SectionWrapper bg="muted" className="min-h-screen flex items-center justify-center font-sans">
      <Container className="max-w-md mx-auto text-center space-y-6 px-6">
        <div className="space-y-3">
          <div className="h-16 w-16 bg-rose-500/10 border border-rose-500/20 rounded-full flex items-center justify-center mx-auto text-rose-500">
            <AlertOctagon className="h-8 w-8 stroke-[1.25]" />
          </div>
          <h1 className="font-display text-2xl font-light text-neutral-200 uppercase tracking-widest">
            Peak Path Interrupted
          </h1>
          <p className="text-xs text-neutral-500 font-light leading-relaxed max-w-xs mx-auto">
            A temporary system disturbance occurred during page compilation. The error has been registered for administrative review.
          </p>
        </div>

        {error.digest && (
          <div className="bg-neutral-900 border border-white/5 py-2 px-4 rounded text-[10px] font-mono text-neutral-500 max-w-xs mx-auto truncate">
            Fault Signature: {error.digest}
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row gap-3 max-w-xs mx-auto">
          <button
            onClick={() => reset()}
            className="flex-1 bg-primary hover:bg-primary/95 text-primary-foreground text-xs uppercase tracking-widest font-semibold py-3.5 rounded flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retry Stay Segment</span>
          </button>
          <a
            href="/"
            className="flex-1 border border-white/10 hover:bg-neutral-900 text-neutral-300 text-xs uppercase tracking-widest font-light py-3.5 rounded flex items-center justify-center transition-all"
          >
            Go to Sanctuary
          </a>
        </div>
      </Container>
    </SectionWrapper>
  );
}
