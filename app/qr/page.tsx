import React from "react";
import type { Metadata } from "next";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { QrGenerator } from "@/components/tools/QrGenerator";
import { AdBanner } from "@/components/AdBanner";
import { ToolGuideSection } from "@/components/ToolGuideSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Generador de códigos QR gratis sin caducidad (WhatsApp, WiFi, URL)",
  description:
    "Crea códigos QR permanentes para enlaces, WiFi, WhatsApp Perú (+51) y vCard. Personaliza colores, agrega tu logo y descarga en PNG y SVG sin registro.",
  path: "/qr",
});

export default function QrPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Generador de Códigos QR"
        title="Generador de Códigos QR sin caducidad"
        description="Crea códigos QR estáticos para URLs, acceso WiFi, chats de WhatsApp o contactos vCard con colores personalizados, logo central y descarga en PNG y SVG."
      />

      <div className="mx-auto max-w-[1680px] px-4 pt-6 sm:px-6 lg:px-8">

      <QrGenerator />

      <AdBanner />

      <ToolGuideSection
        toolName="Generador de Códigos QR"
        toolUrlPath="/qr"
        applicationCategory="UtilitiesApplication"
        summary="Genera códigos QR 100% estáticos que codifican directamente tu información sin intermediarios ni redirecciones. Esto garantiza que funcionen para siempre en cartas, tarjetas personales, carteles o empaques."
        steps={[
          "Selecciona el tipo de código QR: URL / Texto, WiFi, WhatsApp o tarjeta de contacto vCard.",
          "Completa los datos correspondientes y observa la vista previa actualizarse al instante.",
          "Personaliza el color de primer plano, fondo y añade opcionalmente el logotipo de tu marca en el centro.",
          "Descarga el resultado en PNG para web o en SVG vectorial si vas a imprimirlo en gran formato.",
        ]}
        privacyNote="Tus contraseñas de WiFi, números de WhatsApp y datos de contacto se codifican directamente en tu navegador mediante la librería qrcode. No pasan por ningún servidor ni acortador de enlaces."
        faqs={[
          {
            question: "¿Los códigos QR generados caducan con el tiempo?",
            answer:
              "Nunca. Son códigos QR estáticos que contienen directamente tu URL, clave WiFi o vCard sin depender de redirecciones ni suscripciones.",
          },
          {
            question: "¿El código QR seguirá escaneándose si le agrego un logo en el centro?",
            answer:
              "Sí. Al subir un logo, Kamay activa automáticamente el nivel máximo de corrección de errores (nivel H, hasta 30% de recuperación) para que cualquier cámara lo lea sin problemas.",
          },
          {
            question: "¿Qué formato conviene más: PNG o SVG?",
            answer:
              "Usa PNG para redes sociales, documentos digitales o WhatsApp. Usa SVG si vas a enviarlo a imprenta, ya que es vectorial y se puede escalar a cualquier tamaño sin pixelarse.",
          },
          {
            question: "¿Cómo debo escribir el número en el modo WhatsApp?",
            answer:
              "Incluye el código de país seguido del número sin espacios ni el signo +. Por ejemplo, para Perú escribe 51987654321.",
          },
          {
            question: "¿Es seguro crear un QR con la contraseña de mi WiFi?",
            answer:
              "Sí, porque la generación ocurre completamente offline en tu navegador y la clave no se transmite por internet.",
          },
        ]}
      />
      </div>
    </div>
  );
}
