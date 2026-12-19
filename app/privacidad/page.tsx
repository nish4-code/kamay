import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Política de Privacidad y Protección de Datos (Ley N° 29733)",
  description:
    "Conoce cómo Kamay procesa tus archivos 100% en tu navegador sin subir datos a servidores, su alineación con la Ley N° 29733 en Perú y el uso de cookies.",
  path: "/privacidad",
});

export default function PrivacidadPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Privacidad"
        title="Política de Privacidad"
        description="Última actualización: diciembre de 2026. Transparencia total sobre cómo funcionan nuestras herramientas y el uso de cookies."
      />

      <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 lg:px-8">

      <article className="space-y-6 rounded-lg border border-[#E4E4E7] bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">
            1. Procesamiento 100% local en tu navegador
          </h2>
          <p>
            Todas las herramientas de <strong>Kamay</strong> (<code>kamay.vesla.lat</code>) —Suite
            de PDF, Generador de CV ATS, Maquetador de Capturas, Generador de Códigos QR, Suite de
            Imágenes y Simulador de Préstamos— ejecutan su lógica íntegramente en la memoria de tu
            navegador (arquitectura client-side).
          </p>
          <p>
            Tus archivos PDF, imágenes, firmas manuscritas, contraseñas WiFi o datos de currículum
            <strong> nunca se suben ni almacenan</strong> en servidores de Kamay. En el caso del
            Generador de CV ATS, los datos se guardan únicamente en el <code>localStorage</code> de
            tu propio dispositivo para que no pierdas tu borrador; puedes borrarlos en cualquier
            momento con el botón &ldquo;Limpiar todo&rdquo; o borrando los datos del sitio en tu
            navegador.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">
            2. Cookies de terceros y publicidad (Google AdSense)
          </h2>
          <p>
            Para mantener Kamay gratuito y sin registros obligatorios, podemos mostrar anuncios
            gestionados por terceros, como <strong>Google AdSense</strong>. Proveedores externos,
            incluido Google, utilizan cookies para mostrar anuncios basados en visitas anteriores
            del usuario a este u otros sitios web.
          </p>
          <p>
            El uso de cookies de publicidad permite a Google y a sus socios mostrar anuncios
            relevantes. Puedes inhabilitar la publicidad personalizada en cualquier momento desde la{" "}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0A0A0A] hover:underline"
            >
              Configuración de anuncios de Google
            </a>{" "}
            o configurar tu navegador para bloquear cookies de terceros.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">
            3. Registros técnicos del servidor
          </h2>
          <p>
            Nuestro servidor web estático puede registrar datos técnicos estándar de acceso (como
            dirección IP anonimizada, fecha, ruta solicitada y agente de usuario) estrictamente para
            seguridad, prevención de abuso y diagnóstico de disponibilidad. Estos registros no
            contienen jamás el contenido de los archivos que procesas en las herramientas.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">
            4. Marco legal en el Perú (Ley N° 29733)
          </h2>
          <p>
            Como referencia de transparencia, Kamay se alinea con los principios de la{" "}
            <strong>Ley N° 29733, Ley de Protección de Datos Personales</strong>, y su reglamento:
            finalidad, proporcionalidad y seguridad. Como los archivos y datos que ingresas se
            procesan solo en tu dispositivo, Kamay no recopila ni almacena datos personales de esos
            documentos. Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición
            (ARCO) escribiéndonos desde la página de contacto.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[#0A0A0A]">5. Contacto sobre privacidad</h2>
          <p>
            Si tienes preguntas sobre esta política o el funcionamiento técnico de Kamay, escríbenos
            a través de nuestra página de{" "}
            <Link href="/contacto" prefetch={true} className="font-medium text-[#0A0A0A] hover:underline">
              Contacto
            </Link>
            .
          </p>
        </section>
      </article>
      </div>
    </div>
  );
}
