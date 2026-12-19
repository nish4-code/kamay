import React from "react";
import type { Metadata } from "next";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { PdfSuite } from "@/components/tools/PdfSuite";
import { AdBanner } from "@/components/AdBanner";
import { ToolGuideSection } from "@/components/ToolGuideSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Unir, dividir y firmar PDF gratis sin subir archivos",
  description:
    "Une archivos PDF, extrae páginas por rango, convierte imágenes a PDF y estampa tu firma gratis y 100% en tu navegador, sin registros ni marcas de agua.",
  path: "/pdf",
});

export default function PdfPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Suite de PDF Privada"
        title="Suite de PDF Privada"
        description="Une varios documentos, extrae rangos de páginas, convierte imágenes a PDF o dibuja y estampa tu firma sin subir archivos a la nube."
      />

      <div className="mx-auto max-w-[1680px] px-4 pt-6 sm:px-6 lg:px-8">

      <PdfSuite />

      <AdBanner />

      <ToolGuideSection
        toolName="Suite de PDF Privada"
        toolUrlPath="/pdf"
        applicationCategory="UtilitiesApplication"
        summary="La Suite de PDF de Kamay reúne las cuatro operaciones más comunes sobre documentos PDF —unir, dividir por rangos, convertir imágenes a PDF y firmar— en una sola interfaz rápida que corre completamente en tu dispositivo usando pdf-lib."
        steps={[
          "Elige la pestaña que necesitas: Unir PDFs, Dividir / Extraer, Imágenes a PDF o Firmar PDF.",
          "Arrastra tus archivos desde tu equipo o haz clic en el área de carga para seleccionarlos.",
          "Ajusta el orden, el rango de páginas (por ejemplo 1-3, 5) o dibuja tu firma en el lienzo.",
          "Haz clic en el botón de descarga para obtener tu nuevo PDF al instante.",
        ]}
        privacyNote="A diferencia de otros editores online, Kamay jamás sube tus contratos, facturas o documentos personales a un servidor externo. La librería pdf-lib se carga dinámicamente y procesa los bytes exclusivamente en la memoria RAM de tu navegador."
        faqs={[
          {
            question: "¿Mis archivos PDF se guardan en algún servidor?",
            answer:
              "No. Todo el procesamiento ocurre localmente en tu navegador. Al cerrar la pestaña, los archivos en memoria se descartan automáticamente.",
          },
          {
            question: "¿Existe un límite de tamaño o cantidad de archivos?",
            answer:
              "No imponemos límites artificiales ni marcas de agua. El único límite práctico es la memoria disponible en tu navegador o dispositivo.",
          },
          {
            question: "¿Cómo indico qué páginas extraer al dividir un PDF?",
            answer:
              "Escribe los números separados por comas y usa guiones para rangos continuos. Por ejemplo, '1-3, 5, 8-10' genera un PDF con las páginas 1, 2, 3, 5, 8, 9 y 10.",
          },
          {
            question: "¿Puedo convertir imágenes WebP además de JPG y PNG?",
            answer:
              "Sí. Los archivos JPG y PNG se incrustan directamente y las imágenes WebP se convierten localmente a PNG mediante Canvas antes de añadirse al PDF.",
          },
          {
            question: "¿La firma manuscrita sirve para documentos con contraseña?",
            answer:
              "Si un PDF está encriptado contra modificaciones, primero deberás quitarle la contraseña antes de poder estampar la firma o combinar páginas.",
          },
        ]}
      />
      </div>
    </div>
  );
}
