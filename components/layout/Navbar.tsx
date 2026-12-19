"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { KamayLogo } from "@/components/brand/KamayLogo";
import { KAMAY_TOOLS } from "@/lib/tools";

const NAV_LABELS: Record<string, string> = {
  pdf: "PDF",
  "cv-ats": "CV",
  mockups: "Mockups",
  qr: "QR",
  imagenes: "Imágenes",
  prestamos: "Préstamos",
};

function navLabel(href: string) {
  const key = href.split("/").filter(Boolean).pop() ?? "";
  return NAV_LABELS[key] ?? key;
}

export function Navbar() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => pathname === href || pathname === `${href}/`;

  return (
    <header className="no-print sticky top-0 z-40 w-full border-b border-[#E4E4E7] bg-white">
      <div className="mx-auto flex h-12 max-w-[1680px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link prefetch={true} href="/" aria-label="Kamay, ir al inicio" className="rounded-md">
          <KamayLogo size="sm" />
        </Link>

        <nav aria-label="Herramientas" className="hidden items-center gap-0.5 lg:flex">
          {KAMAY_TOOLS.map((tool) => {
            const active = isActive(tool.href);
            return (
              <Link prefetch={true}
                key={tool.id}
                href={tool.href}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#F5F4F0] text-[#0A0A0A]"
                    : "text-slate-500 hover:bg-[#F5F4F0] hover:text-[#0A0A0A]"
                }`}
              >
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[#E14925]" aria-hidden="true" />}
                {navLabel(tool.href)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 font-mono text-[11px] text-slate-600 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
            LOCAL · 0 KB SUBIDOS
          </span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] text-slate-700 hover:border-[#0A0A0A] lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#E4E4E7] bg-white lg:hidden">
          <ul className="mx-auto max-w-[1680px] divide-y divide-[#E4E4E7] px-4 sm:px-6">
            {KAMAY_TOOLS.map((tool) => (
              <li key={tool.id}>
                <Link prefetch={true}
                  href={tool.href}
                  className="flex items-center justify-between py-3 text-sm text-[#0A0A0A]"
                >
                  <span>{tool.name}</span>
                  
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
