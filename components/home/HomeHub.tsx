import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CommandBar } from "@/components/home/CommandBar";
import { KAMAY_TOOLS, type KamayTool } from "@/lib/tools";

function routeLabel(href: string) {
  return `/${href.split("/").filter(Boolean).pop() ?? ""}`;
}

const toolById = (id: string) => KAMAY_TOOLS.find((t) => t.id === id) as KamayTool;

/* ---------- Wireframes CSS ---------- */
function PdfWireframe() {
  return (
    <div className="relative h-40 overflow-hidden rounded-md border border-[#E4E4E7] bg-[#FAFAFA]" aria-hidden="true">
      <div className="absolute inset-0 flex items-center justify-center gap-3 px-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-24 w-[72px] rounded border border-[#E4E4E7] bg-white p-2 transition-transform duration-300 ease-out group-hover:translate-y-[-6px]"
            style={{ transitionDelay: `${i * 40}ms` }}
          >
            <div className="h-1.5 w-8 rounded-sm bg-[#0A0A0A]" />
            <div className="mt-2 space-y-1">
              <div className="h-1 w-full rounded-sm bg-[#E4E4E7]" />
              <div className="h-1 w-5/6 rounded-sm bg-[#E4E4E7]" />
              <div className="h-1 w-full rounded-sm bg-[#E4E4E7]" />
              <div className="h-1 w-2/3 rounded-sm bg-[#E4E4E7]" />
            </div>
            {i === 2 && (
              <svg viewBox="0 0 60 20" className="mt-2 h-4 w-full" fill="none">
                <path
                  d="M2 15 C10 2, 14 18, 22 9 S36 4, 44 12 S54 14, 58 6"
                  stroke="#E14925"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
        ))}
        <div className="flex flex-col items-center font-mono text-[10px] text-slate-500">
          <span className="text-base text-[#0A0A0A] transition-transform duration-300 group-hover:translate-x-1">→</span>
          <span>.pdf</span>
        </div>
      </div>
      <div className="absolute bottom-2 left-3 right-3 flex justify-between font-mono text-[10px] text-slate-500">
        <span>unir</span>
        <span>dividir</span>
        <span>imágenes</span>
        <span>firmar</span>
      </div>
    </div>
  );
}

function CvWireframe() {
  return (
    <div className="relative h-40 overflow-hidden rounded-md border border-[#E4E4E7] bg-[#FAFAFA]" aria-hidden="true">
      <div className="absolute inset-0 flex items-end justify-center">
        <div className="mt-6 h-[136px] w-[110px] translate-y-3 rounded-t border border-[#E4E4E7] bg-white p-2.5 transition-transform duration-300 ease-out group-hover:translate-y-1">
          <div className="h-2 w-16 rounded-sm bg-[#0A0A0A]" />
          <div className="mt-1 h-1 w-24 rounded-sm bg-[#E4E4E7]" />
          <div className="mt-3 h-1 w-10 rounded-sm bg-[#0A0A0A]" />
          <div className="mt-1 space-y-1">
            <div className="h-1 w-full rounded-sm bg-[#E4E4E7]" />
            <div className="h-1 w-11/12 rounded-sm bg-[#E4E4E7]" />
          </div>
          <div className="mt-2.5 h-1 w-12 rounded-sm bg-[#0A0A0A]" />
          <div className="mt-1 space-y-1">
            <div className="h-1 w-full rounded-sm bg-[#E4E4E7]" />
            <div className="h-1 w-5/6 rounded-sm bg-[#E4E4E7]" />
            <div className="h-1 w-full rounded-sm bg-[#E4E4E7]" />
          </div>
          <div className="mt-2.5 h-1 w-9 rounded-sm bg-[#0A0A0A]" />
          <div className="mt-1 h-1 w-3/4 rounded-sm bg-[#E4E4E7]" />
        </div>
      </div>
      <div className="absolute left-3 top-3 space-y-1.5 font-mono text-[10px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E14925] opacity-0 transition-opacity group-hover:opacity-100" />
          1 columna
        </div>
        <div>texto real</div>
        <div>A4 · print</div>
      </div>
    </div>
  );
}

/* ---------- Celdas del bento ---------- */
const cellBase =
  "group relative flex flex-col justify-between bg-white p-5 sm:p-6 transition-[outline-color] hover:z-10 hover:outline hover:outline-1 hover:-outline-offset-1 hover:outline-[#0A0A0A] focus-visible:z-10";

function CellHead({ tool }: { tool: KamayTool }) {
  return (
    <div className="flex items-center justify-between font-mono text-xs text-slate-500">
      <span>{routeLabel(tool.href) === "/prestamos" ? "/finanzas/prestamos" : tool.href}</span>
      <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0A0A0A]" />
    </div>
  );
}

export function HomeHub() {
  const pdf = toolById("pdf");
  const cv = toolById("cv-ats");
  const mockups = toolById("mockups");
  const qr = toolById("qr");
  const imagenes = toolById("imagenes");
  const prestamos = toolById("prestamos");

  return (
    <div>
      {/* Hero asimétrico */}
      <section className="border-b border-[#E4E4E7]">
        <div className="mx-auto grid max-w-[1680px] grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.04] text-[#0A0A0A] sm:text-5xl lg:text-[64px]">
              Utilidades de escritorio, directo en el navegador.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-slate-600">
              Procesa PDFs, imágenes, códigos QR, currículums y créditos en la memoria local de tu
              navegador. Sin cuenta y sin subir ningún archivo.
            </p>
            <p className="mt-5 font-mono text-xs text-slate-500">
              Atajos: <kbd className="rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5">⌘K</kbd> buscar ·{" "}
              <kbd className="rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5">Ctrl+V</kbd> pegar captura en /mockups
            </p>
          </div>

          <div className="lg:col-span-5 lg:pt-2">
            <CommandBar />
          </div>
        </div>
      </section>

      {/* Catálogo bento */}
      <section id="herramientas" aria-label="Herramientas" className="mx-auto max-w-[1680px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Índice de herramientas</h2>
          <span className="font-mono text-xs text-slate-500">6 rutas · sin registro</span>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#E4E4E7] md:grid-cols-12">
          {/* Fila 1: módulos amplios con wireframe */}
          <Link prefetch={true} href={pdf.href} className={`${cellBase} md:col-span-7`}>
            <CellHead tool={pdf} />
            <div className="mt-5">
              <PdfWireframe />
            </div>
            <div className="mt-5">
              <h3 className="text-xl font-semibold">{pdf.name}</h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">{pdf.description}</p>
            </div>
          </Link>

          <Link prefetch={true} href={cv.href} className={`${cellBase} md:col-span-5`}>
            <CellHead tool={cv} />
            <div className="mt-5">
              <CvWireframe />
            </div>
            <div className="mt-5">
              <h3 className="text-xl font-semibold">{cv.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{cv.description}</p>
            </div>
          </Link>

          {/* Fila 2: jerarquía variada */}
          <Link prefetch={true} href={mockups.href} className={`${cellBase} min-h-[210px] md:col-span-5`}>
            <CellHead tool={mockups} />
            <div className="mt-6">
              <h3 className="text-lg font-semibold">{mockups.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{mockups.description}</p>
              <p className="mt-4 font-mono text-xs text-slate-500">
                <kbd className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5">Ctrl+V</kbd> → PNG 2x
              </p>
            </div>
          </Link>

          <Link prefetch={true} href={qr.href} className={`${cellBase} min-h-[210px] md:col-span-3`}>
            <CellHead tool={qr} />
            <div className="mt-6">
              <h3 className="text-lg font-semibold">{qr.shortName}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">URL, WiFi, WhatsApp y vCard. PNG y SVG.</p>
              <p className="mt-4 font-mono text-xs text-slate-500">sin caducidad</p>
            </div>
          </Link>

          <Link prefetch={true} href={imagenes.href} className={`${cellBase} min-h-[210px] md:col-span-4`}>
            <CellHead tool={imagenes} />
            <div className="mt-6">
              <h3 className="text-lg font-semibold">{imagenes.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{imagenes.description}</p>
              <p className="mt-4 font-mono text-xs text-slate-500">.webp · .png · .jpg</p>
            </div>
          </Link>

          {/* Fila 3: franja ancha */}
          <Link prefetch={true} href={prestamos.href} className={`${cellBase} md:col-span-12 md:flex-row md:items-center md:gap-10`}>
            <div className="flex-1">
              <CellHead tool={prestamos} />
              <h3 className="mt-4 text-lg font-semibold">{prestamos.name}</h3>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600">{prestamos.description}</p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-md border border-[#E4E4E7] bg-[#E4E4E7] font-mono text-xs md:mt-0 md:w-[380px]">
              <div className="bg-[#FAFAFA] p-3">
                <div className="text-slate-500">sistema</div>
                <div className="mt-1 text-[#0A0A0A]">Francés</div>
              </div>
              <div className="bg-[#FAFAFA] p-3">
                <div className="text-slate-500">sistema</div>
                <div className="mt-1 text-[#0A0A0A]">Alemán</div>
              </div>
              <div className="bg-[#FAFAFA] p-3">
                <div className="text-slate-500">export</div>
                <div className="mt-1 text-[#0A0A0A]">.csv</div>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Franja técnica */}
      <section aria-label="Especificaciones de privacidad" className="mx-auto max-w-[1680px] px-4 pb-16 sm:px-6 lg:px-8">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#E4E4E7] md:grid-cols-4">
          {[
            { k: "Procesamiento", v: "Client-side" },
            { k: "Registro", v: "Ninguno" },
            { k: "Almacenamiento", v: "RAM del navegador" },
            { k: "Costo", v: "Gratis" },
          ].map((row) => (
            <div key={row.k} className="bg-white px-5 py-4">
              <dt className="font-mono text-xs text-slate-500">{row.k}</dt>
              <dd className="mt-1 flex items-center gap-2 font-mono text-sm text-[#0A0A0A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
                {row.v}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
