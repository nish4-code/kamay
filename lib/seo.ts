import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/tools";

interface BuildPageMetadataOptions {
  /** Título sin sufijo "| Kamay" (layout.tsx añade el template automáticamente) */
  title: string;
  /** Descripción clara de 140–155 caracteres */
  description: string;
  /** Ruta pública iniciando con "/", ej. "/pdf" o "/" */
  path: string;
  /** Usar título absoluto sin el template "| Kamay" */
  absoluteTitle?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: BuildPageMetadataOptions): Metadata {
  const normalizedPath = path === "/" ? "" : path.replace(/\/+$/, "");
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "es_PE",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}
