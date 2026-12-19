import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-semibold text-[#0A0A0A] tabular-nums">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#0A0A0A] sm:text-3xl">
        Página no encontrada
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        La ruta que buscas no existe o fue movida. Vuelve al inicio para acceder a las 6
        herramientas gratuitas de Kamay.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center rounded-md bg-[#0A0A0A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black"
      >
        Ir al inicio
      </Link>
    </div>
  );
}
