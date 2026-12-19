import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Acerca de Kamay — Suite de herramientas privadas en el navegador",
  description:
    "Descubre cómo funciona Kamay: seis utilidades digitales gratuitas que se ejecutan 100% en la memoria de tu navegador sin registros ni servidores externos.",
  path: "/acerca",
});

export default function AcercaPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Acerca de Kamay"
        title="Acerca de Kamay"
        description="“Kamay” significa hacer o crear en quechua. Construimos herramientas cotidianas rápidas, limpias y respetuosas con tu privacidad."
      />

      <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 lg:px-8">

      <article className="space-y-6 rounded-lg border border-[#E4E4E7] bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">Por qué creamos Kamay</h2>
          <p>
            Tareas simples como unir dos PDFs, crear un código QR permanente, comprimir una foto a
            WebP o preparar un CV limpio suelen estar rodeadas de páginas lentas, registros
            obligatorios, límites de 2 archivos al día o marcas de agua inesperadas.
          </p>
          <p>
            <strong>Kamay</strong> reúne las 6 utilidades digitales más frecuentes en un único
            proyecto ligero que carga al instante y funciona directamente en tu navegador sin enviar
            tus documentos a servidores de terceros.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">Arquitectura sin servidor</h2>
          <p>
            Cada herramienta de Kamay carga dinámicamente únicamente la librería que necesita (como{" "}
            <code>pdf-lib</code>, <code>qrcode</code>, <code>html-to-image</code> o las APIs nativas
            de <code>Canvas</code> y <code>localStorage</code>). Esto permite cero latencia de
            subida y privacidad verificable incluso desde la pestaña de red de tu navegador.
          </p>
        </section>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center rounded-md bg-[#0A0A0A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black"
          >
            Explorar las 6 herramientas
          </Link>
        </div>
      </article>
      </div>
    </div>
  );
}
