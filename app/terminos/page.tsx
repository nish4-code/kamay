import React from "react";
import type { Metadata } from "next";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Términos de Uso",
  description:
    "Condiciones claras de uso gratuito de las herramientas digitales de Kamay en Perú, carácter referencial del simulador financiero y responsabilidad local.",
  path: "/terminos",
});

export default function TerminosPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Términos de uso"
        title="Términos de Uso"
        description="Condiciones claras y directas para el uso gratuito de la suite Kamay."
      />

      <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 lg:px-8">

      <article className="space-y-6 rounded-lg border border-[#E4E4E7] bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">1. Aceptación y uso gratuito</h2>
          <p>
            Al acceder y utilizar <strong>Kamay</strong> (<code>kamay.vesla.lat</code>), aceptas
            estos términos. Todas las herramientas se ofrecen de manera gratuita para uso personal,
            educativo o profesional sin necesidad de registro.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">
            2. Responsabilidad sobre los archivos y resultados
          </h2>
          <p>
            El usuario es el único responsable del contenido de los documentos, imágenes, códigos QR
            y currículums que procesa localmente en su navegador. Recomendamos conservar siempre una
            copia de respaldo de tus archivos originales.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">
            3. Carácter referencial del Simulador de Préstamos
          </h2>
          <p>
            Los cálculos mostrados en el Simulador de Préstamos tienen fines exclusivamente
            informativos y educativos. No constituyen asesoría financiera, legal ni una oferta
            vinculante de crédito. Consulta siempre las condiciones finales con tu entidad
            financiera.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">
            4. Disponibilidad del servicio
          </h2>
          <p>
            Kamay se proporciona &ldquo;tal cual&rdquo;, procurando máxima disponibilidad y
            precisión técnica, pero sin garantía de funcionamiento ininterrumpido en navegadores
            obsoletos o dispositivos con memoria insuficiente.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">5. Legislación aplicable</h2>
          <p>
            Estos términos se rigen por las leyes de la República del Perú. Cualquier controversia
            se someterá a los juzgados y tribunales competentes de Lima, sin perjuicio de los
            derechos que te reconozca la normativa de protección al consumidor.
          </p>
        </section>
      </article>
      </div>
    </div>
  );
}
