import React from "react";
import type { Metadata } from "next";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { MockupStudio } from "@/components/tools/MockupStudio";
import { AdBanner } from "@/components/AdBanner";
import { ToolGuideSection } from "@/components/ToolGuideSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Maquetador de capturas de pantalla gratis con marco macOS",
  description:
    "Pega tu captura con Ctrl+V, agrega fondos degradados, marco macOS, bordes redondeados y sombra, y exporta en PNG HD 2x sin registro ni marcas de agua.",
  path: "/mockups",
});

export default function MockupsPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Maquetador de Capturas"
        title="Maquetador de Capturas de Pantalla"
        description="Pega tu captura con Ctrl+V o arrástrala al lienzo, personaliza el fondo, marco macOS, bordes y sombra, y descárgala en PNG de alta resolución."
      />

      <div className="mx-auto max-w-[1680px] px-4 pt-6 sm:px-6 lg:px-8">

      <MockupStudio />

      <AdBanner />

      <ToolGuideSection
        toolName="Maquetador de Capturas de Pantalla"
        toolUrlPath="/mockups"
        applicationCategory="UtilitiesApplication"
        summary="Transforma capturas de pantalla de interfaces, dashboards o código en imágenes listas para redes sociales, documentación o presentaciones comerciales sin abrir programas pesados de diseño."
        steps={[
          "Arrastra una imagen desde tu equipo o presiona Ctrl+V (⌘V en Mac) para pegar directamente desde el portapapeles.",
          "Elige un fondo degradado o sólido y decide si deseas el marco de ventana macOS o un estilo limpio.",
          "Ajusta el padding, los bordes redondeados y la intensidad de la sombra hasta lograr el encuadre ideal.",
          "Pulsa 'Exportar PNG (HD 2x)' para descargar tu imagen nítida sin marcas de agua.",
        ]}
        privacyNote="Las capturas que subes o pegas se cargan mediante FileReader en la memoria local de tu navegador y se renderizan con html-to-image en tu propio equipo. Ninguna imagen se envía a servidores externos."
        faqs={[
          {
            question: "¿Puedo pegar capturas directamente sin guardarlas primero en mi disco?",
            answer:
              "Sí. Toma una captura con la herramienta de recortes de Windows, macOS o Linux y presiona Ctrl+V (o ⌘V) en cualquier lugar de la página.",
          },
          {
            question: "¿En qué resolución se exporta el archivo PNG?",
            answer:
              "La exportación usa pixelRatio: 2, generando una imagen Retina en alta definición ideal para LinkedIn, X, blogs y presentaciones.",
          },
          {
            question: "¿Se agrega alguna marca de agua al descargar?",
            answer:
              "No. Tus mockups se descargan completamente limpios y sin restricciones de uso comercial.",
          },
          {
            question: "¿Puedo quitar la barra de ventana estilo macOS?",
            answer:
              "Sí. Cambia el selector de marco de 'Ventana macOS' a 'Limpio' para mostrar solo tu captura con bordes redondeados y sombra.",
          },
          {
            question: "¿Funciona con capturas muy anchas o verticales?",
            answer:
              "Sí. El lienzo se adapta automáticamente a las proporciones originales de tu imagen para evitar recortes no deseados.",
          },
        ]}
      />
      </div>
    </div>
  );
}
