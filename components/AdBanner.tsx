"use client";

import React, { useEffect } from "react";

interface AdBannerProps {
  slot?: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdBanner({
  slot = "",
  format = "auto",
  className = "",
}: AdBannerProps) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense aún no ha cargado o fue bloqueado por el navegador
    }
  }, [clientId]);

  if (!clientId) {
    return null;
  }

  return (
    <aside
      aria-label="Publicidad"
      className={`no-print my-8 flex min-h-[100px] w-full items-center justify-center overflow-hidden rounded-md border border-[#E4E4E7] bg-white px-4 py-3 ${className}`}
    >
      <ins
        className="adsbygoogle block w-full"
        style={{ display: "block", minHeight: "90px" }}
        data-ad-client={clientId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
