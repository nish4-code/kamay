import React from "react";
import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contacto",
  description:
    "Comunícate con el equipo de Kamay (kamay.vesla.lat) para sugerencias, reporte de errores o consultas sobre privacidad y protección de datos en Perú.",
  path: "/contacto",
});

export default function ContactoPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Contacto"
        title="Contacto"
        description="¿Encontraste un error, tienes una sugerencia para mejorar una herramienta o una consulta legal? Escríbenos."
      />

      <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 lg:px-8">

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#F5F4F0] text-[#0A0A0A]">
            <Mail className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[#0A0A0A]">Correo electrónico</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Para soporte técnico, sugerencias de nuevas herramientas o consultas de privacidad.
          </p>
          <a
            href="mailto:hola@vesla.lat"
            className="mt-4 inline-block text-sm font-semibold text-[#0A0A0A] hover:underline"
          >
            hola@vesla.lat
          </a>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#ECFDF5] text-[#059669]">
            <MessageSquare className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[#0A0A0A]">Reporte de errores</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Si alguna herramienta falló con un archivo específico, indícanos el navegador que usas y
            el tipo de archivo (sin necesidad de adjuntar documentos privados).
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}
