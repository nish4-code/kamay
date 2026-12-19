import React from "react";
import Link from "next/link";
import { KamayLogo } from "@/components/brand/KamayLogo";
import { KAMAY_TOOLS, LEGAL_LINKS } from "@/lib/tools";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-[#E4E4E7] bg-white">
      <div className="mx-auto grid max-w-[1680px] grid-cols-1 gap-px bg-[#E4E4E7] md:grid-cols-12">
        <div className="bg-white px-4 py-10 sm:px-6 md:col-span-5 lg:pl-8">
          <Link prefetch={true} href="/" className="inline-block">
            <KamayLogo size="md" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
            Kamay significa «hacer» en quechua. Seis utilidades que corren en la memoria de tu
            navegador: tus archivos no se suben a ningún servidor.
          </p>
        </div>

        <div className="bg-white px-4 py-10 sm:px-6 md:col-span-4">
          <h2 className="font-mono text-xs text-slate-500">Herramientas</h2>
          <ul className="mt-4 space-y-2.5">
            {KAMAY_TOOLS.map((tool) => (
              <li key={tool.id}>
                <Link prefetch={true}
                  href={tool.href}
                  className="group flex items-baseline justify-between gap-4 text-sm text-[#0A0A0A] hover:underline hover:underline-offset-4"
                >
                  <span>{tool.shortName}</span>
                  <span className="font-mono text-xs text-slate-500">{tool.href}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white px-4 py-10 sm:px-6 md:col-span-3 lg:pr-8">
          <h2 className="font-mono text-xs text-slate-500">Legal</h2>
          <ul className="mt-4 space-y-2.5">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link prefetch={true}
                  href={link.href}
                  className="flex items-baseline justify-between gap-4 text-sm text-[#0A0A0A] hover:underline hover:underline-offset-4"
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-xs text-slate-500">{link.href}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E4E4E7]">
        <div className="mx-auto flex max-w-[1680px] flex-col gap-1 px-4 py-4 font-mono text-[11px] text-slate-500 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <span>© {currentYear} kamay.vesla.lat</span>
          <span>procesamiento: client-side · registro: ninguno</span>
        </div>
      </div>
    </footer>
  );
}
