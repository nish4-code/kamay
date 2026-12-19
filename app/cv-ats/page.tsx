import React from "react";
import type { Metadata } from "next";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { CvAtsBuilder } from "@/components/tools/CvAtsBuilder";
import { AdBanner } from "@/components/AdBanner";
import { ToolGuideSection } from "@/components/ToolGuideSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Generador de CV formato ATS gratis en PDF (A4) Perú",
  description:
    "Crea tu currículum vitae en formato ATS de una sola columna en hoja A4. Autoguardado local en tu navegador y descarga directa en PDF sin registro.",
  path: "/cv-ats",
});

export default function CvAtsPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Generador de CV ATS"
        title="Generador de CV formato ATS"
        description="Estructura tu currículum en una sola columna legible por software de selección (ATS), con autoguardado local y exportación directa a PDF A4."
      />

      <div className="mx-auto max-w-[1680px] px-4 pt-6 sm:px-6 lg:px-8">

      <CvAtsBuilder />

      <AdBanner />

      <ToolGuideSection
        toolName="Generador de CV formato ATS"
        toolUrlPath="/cv-ats"
        applicationCategory="UtilitiesApplication"
        summary="Esta herramienta te permite redactar un currículum profesional en formato de una sola columna sin tablas complejas, iconos ni gráficos que confundan a los sistemas automáticos de seguimiento de candidatos (ATS)."
        steps={[
          "Completa tus datos personales, resumen profesional, experiencia laboral, educación y habilidades en el formulario izquierdo.",
          "Revisa la vista previa en tiempo real a la derecha mientras ajustas cada sección.",
          "Tus cambios se guardan automáticamente en el navegador para que no pierdas tu avance.",
          "Haz clic en 'Descargar PDF' y elige 'Guardar como PDF' en el diálogo de impresión (sin encabezados ni pies de página del navegador).",
        ]}
        privacyNote="Tu información personal, historial laboral y correo electrónico se guardan únicamente en el almacenamiento local (localStorage) de tu propio navegador. Kamay nunca recopila ni vende datos de currículums."
        faqs={[
          {
            question: "¿Qué significa que un CV sea compatible con ATS?",
            answer:
              "Los sistemas ATS (Applicant Tracking Systems) leen el texto del PDF de arriba hacia abajo. Un diseño de 1 columna con encabezados claros y texto seleccionable evita que tus datos se mezclen o se descarten automáticamente.",
          },
          {
            question: "¿Por qué la descarga usa la impresión nativa del navegador?",
            answer:
              "Porque genera un PDF con texto 100% vectorial y seleccionable (no una imagen), exactamente lo que los filtros ATS y reclutadores necesitan para indexar tus palabras clave.",
          },
          {
            question: "¿Perderé mi CV si cierro la pestaña?",
            answer:
              "No. Todo lo que escribes se guarda automáticamente en el localStorage de tu navegador en ese mismo dispositivo.",
          },
          {
            question: "¿Cómo evito que aparezca la fecha o URL al guardar el PDF?",
            answer:
              "En la ventana de impresión de Chrome, Edge o Safari, despliega 'Más ajustes' y desmarca la casilla 'Encabezados y pies de página'.",
          },
          {
            question: "¿Puedo agregar varias experiencias y estudios?",
            answer:
              "Sí. Usa los botones 'Agregar puesto' y 'Agregar estudio' para añadir tantos registros como necesites; cada bloque incluye reglas CSS para evitar cortes bruscos entre páginas.",
          },
        ]}
      />
      </div>
    </div>
  );
}
