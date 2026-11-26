"use client";

import { useEffect } from "react";

interface AdSlotProps {
  slotId: string;
  label?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export default function AdSlot({ slotId, label = "Sponsored" }: AdSlotProps) {
  const pubId = process.env.NEXT_PUBLIC_ADSENSE_ID;

  useEffect(() => {
    if (!pubId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded yet
    }
  }, [pubId]);

  if (!pubId) {
    return (
      <div className="mx-auto my-8 max-w-4xl rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-6 text-center">
        <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
          {label} · Ad Slot ({slotId})
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto my-8 max-w-4xl overflow-hidden text-center">
      <ins
        className="adsbygoogle block"
        data-ad-client={pubId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}