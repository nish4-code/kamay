"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface ToolPageHeaderProps {
  title: string;
  description: string;
  breadcrumbLabel: string;
}

export function ToolPageHeader({ title, description, breadcrumbLabel }: ToolPageHeaderProps) {
  const pathname = usePathname() ?? "/";
  const route = pathname.replace(/\/$/, "") || "/";

  return (
    <>
      {/* Barra fija del workspace */}
      <div className="no-print sticky top-12 z-30 border-b border-[#E4E4E7] bg-white">
        <div className="mx-auto flex h-11 max-w-[1680px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link prefetch={true}
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] px-2 py-1 font-mono text-xs text-slate-600 transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Volver
            </Link>
            <span className="h-4 w-px bg-[#E4E4E7]" aria-hidden="true" />
            <span className="truncate text-sm font-semibold text-[#0A0A0A]">{breadcrumbLabel}</span>
            <span className="hidden font-mono text-xs text-slate-500 sm:inline">{route}</span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
            LOCAL · 0 KB SUBIDOS
          </span>
        </div>
      </div>

      {/* Título y descripción */}
      <div className="no-print border-b border-[#E4E4E7] bg-white">
        <div className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-semibold text-[#0A0A0A] sm:text-3xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">{description}</p>
        </div>
      </div>
    </>
  );
}
