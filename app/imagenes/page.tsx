import React from "react";
import type { Metadata } from "next";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { ImageSuite } from "@/components/tools/ImageSuite";
import { AdBanner } from "@/components/AdBanner";
import { ToolGuideSection } from "@/components/ToolGuideSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Comprimir imágenes, convertir a WebP y quitar EXIF gratis",
  description:
    "Convierte varias imágenes a WebP, PNG o JPG, reduce su peso comparando antes y después y elimina metadatos EXIF/GPS 100% en tu navegador sin subir fotos.",
  path: "/imagenes",
});

export default function ImagenesPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Suite de Imágenes"
        title="Suite de Imágenes"
        description="Convierte a WebP, PNG o JPG, reduce el peso comparando antes y después, y elimina metadatos EXIF y ubicación GPS directamente en tu navegador."
      />

      <div className="mx-auto max-w-[1680px] px-4 pt-6 sm:px-6 lg:px-8">

      <ImageSuite />

      <AdBanner />

      <ToolGuideSection
        toolName="Suite de Imágenes"
        toolUrlPath="/imagenes"
        applicationCategory="UtilitiesApplication"
        summary="Optimiza fotografías para sitios web, tiendas online o envíos por correo. Permite convertir lotes a WebP, JPG o PNG, ajustar la compresión y limpiar metadatos EXIF sensibles en un solo paso."
        steps={[
          "Selecciona el formato de salida deseado (WebP, JPG o PNG), el nivel de calidad y el ancho máximo opcional.",
          "Mantén marcada la opción 'Quitar metadatos EXIF' si deseas eliminar información de cámara y coordenadas GPS.",
          "Arrastra una o varias imágenes al área de carga; el navegador las procesará automáticamente.",
          "Revisa el ahorro de peso obtenido y descarga cada imagen optimizada.",
        ]}
        privacyNote="Las fotografías se decodifican y re-renderizan en un Canvas HTML5 local o con browser-image-compression en tu propio dispositivo. Tus fotos privadas nunca abandonan tu navegador."
        faqs={[
          {
            question: "¿Qué son los metadatos EXIF y por qué conviene eliminarlos?",
            answer:
              "Los archivos de cámara y celulares suelen guardar la ubicación GPS exacta, el modelo del dispositivo y la fecha de captura. Re-renderizar la imagen en Canvas elimina esos metadatos antes de publicarla.",
          },
          {
            question: "¿Por qué WebP suele pesar mucho menos que JPG o PNG?",
            answer:
              "WebP es un formato moderno soportado por todos los navegadores actuales que logra entre 25% y 45% menos peso manteniendo la misma nitidez visual.",
          },
          {
            question: "¿Puedo cambiar la calidad después de haber subido las imágenes?",
            answer:
              "Sí. Modifica el formato, la calidad o el ancho máximo y haz clic en 'Aplicar cambios' para volver a procesar todo el lote.",
          },
          {
            question: "¿Qué ocurre con la transparencia si convierto un PNG a JPG?",
            answer:
              "Como JPG no soporta canales alfa, el fondo transparente se rellena automáticamente con blanco puro para evitar bordes negros.",
          },
          {
            question: "¿Existe un límite de fotos que puedo procesar al día?",
            answer:
              "Ninguno. Al ejecutarse en tu propio equipo, puedes optimizar todas las imágenes que necesites sin límites diarios.",
          },
        ]}
      />
      </div>
    </div>
  );
}
