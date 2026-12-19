import React from "react";
import type { Metadata } from "next";
import { HomeHub } from "@/components/home/HomeHub";
import { buildPageMetadata } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/tools";

export const metadata: Metadata = buildPageMetadata({
  title: "Kamay — Herramientas digitales gratis y 100% privadas en Perú",
  description:
    "Edita PDFs, crea tu CV formato ATS, simula préstamos en soles (TEA), genera códigos QR permanentes, optimiza imágenes y crea mockups sin subir archivos.",
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  const webSiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "es-PE",
    description:
      "Suite gratuita de herramientas digitales privadas en Perú que se ejecutan 100% en tu navegador.",
  };

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    email: "hola@vesla.lat",
    areaServed: {
      "@type": "Country",
      name: "Peru",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <HomeHub />
    </>
  );
}
