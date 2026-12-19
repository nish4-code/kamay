"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { KAMAY_TOOLS } from "@/lib/tools";

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function routeLabel(href: string) {
  return `/${href.split("/").filter(Boolean).pop() ?? ""}`;
}

export function CommandBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return KAMAY_TOOLS;
    return KAMAY_TOOLS.filter((tool) =>
      normalize(
        `${tool.name} ${tool.shortName} ${tool.description} ${tool.category} ${tool.href} ${tool.keywords.join(" ")}`
      ).includes(q)
    );
  }, [query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = document.activeElement?.tagName;
      const typing = target === "INPUT" || target === "TEXTAREA";
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      router.push(results[active].href);
    } else if (e.key === "Escape") {
      setQuery("");
      inputRef.current?.blur();
    }
  }

  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white">
      <div className="flex items-center gap-3 border-b border-[#E4E4E7] px-4">
        <Search className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <label htmlFor="command-input" className="sr-only">
          Buscar herramienta
        </label>
        <input
          ref={inputRef}
          id="command-input"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="command-list"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onInputKey}
          placeholder="¿Qué necesitas hacer? pdf, qr, webp, cv…"
          className="h-12 w-full bg-transparent text-sm text-[#0A0A0A] outline-none placeholder:text-slate-500"
        />
        <kbd className="hidden shrink-0 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[11px] text-slate-600 sm:inline-block">
          ⌘K
        </kbd>
      </div>

      <ul id="command-list" role="listbox" aria-label="Herramientas" className="max-h-[320px] overflow-auto p-1.5">
        {results.length === 0 ? (
          <li className="px-3 py-8 text-center text-sm text-slate-600">
            Sin resultados para «{query}». Prueba con <span className="font-mono">pdf</span>,{" "}
            <span className="font-mono">qr</span> o <span className="font-mono">imagen</span>.
          </li>
        ) : (
          results.map((tool, index) => {
            const isActive = index === active;
            return (
              <li key={tool.id} role="option" aria-selected={isActive}>
                <Link prefetch={true}
                  href={tool.href}
                  onMouseEnter={() => setActive(index)}
                  className={`flex items-center justify-between gap-3 rounded-md px-3 py-2.5 transition-colors ${
                    isActive ? "bg-[#F5F4F0]" : ""
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        isActive ? "bg-[#E14925]" : "bg-[#E4E4E7]"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-medium text-[#0A0A0A]">{tool.shortName}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 font-mono text-xs text-slate-500">
                    {routeLabel(tool.href)}
                    {isActive && <CornerDownLeft className="h-3.5 w-3.5 text-[#0A0A0A]" aria-hidden="true" />}
                  </span>
                </Link>
              </li>
            );
          })
        )}
      </ul>

      <div className="flex items-center justify-between border-t border-[#E4E4E7] px-4 py-2 font-mono text-[11px] text-slate-500">
        <span>↑↓ navegar · ↵ abrir</span>
        <span>{results.length}/6</span>
      </div>
    </div>
  );
}

