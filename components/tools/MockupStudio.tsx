"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  Download,
  Loader2,
  CheckCircle2,
  ClipboardPaste,
  Trash2,
  Monitor,
  Square,
} from "lucide-react";

interface GradientPreset {
  id: string;
  name: string;
  css: string;
}

const PRESETS: GradientPreset[] = [
  {
    id: "indigo-slate",
    name: "Índigo",
    css: "linear-gradient(135deg, #2563EB 0%, #4F46E5 50%, #1E293B 100%)",
  },
  {
    id: "ocean",
    name: "Océano",
    css: "linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)",
  },
  {
    id: "emerald",
    name: "Esmeralda",
    css: "linear-gradient(135deg, #10B981 0%, #0F766E 100%)",
  },
  {
    id: "sunset",
    name: "Atardecer",
    css: "linear-gradient(135deg, #F97316 0%, #EC4899 100%)",
  },
  {
    id: "graphite",
    name: "Grafito",
    css: "linear-gradient(135deg, #0A0A0A 0%, #334155 100%)",
  },
  {
    id: "studio-light",
    name: "Estudio claro",
    css: "linear-gradient(135deg, #E2E8F0 0%, #F5F4F0 50%, #DBEAFE 100%)",
  },
  {
    id: "sand",
    name: "Arena",
    css: "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 50%, #FCA5A5 100%)",
  },
  {
    id: "clean-white",
    name: "Blanco puro",
    css: "#FFFFFF",
  },
];

type ShadowLevel = "none" | "soft" | "medium" | "deep";

const SHADOW_MAP: Record<ShadowLevel, string> = {
  none: "none",
  soft: "0 10px 25px -5px rgba(15, 23, 42, 0.16)",
  medium: "0 24px 48px -12px rgba(15, 23, 42, 0.30)",
  deep: "0 36px 72px -12px rgba(15, 23, 42, 0.48)",
};

export function MockupStudio() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageName, setImageName] = useState("captura");
  const [presetId, setPresetId] = useState("indigo-slate");
  const [padding, setPadding] = useState(48);
  const [radius, setRadius] = useState(14);
  const [shadow, setShadow] = useState<ShadowLevel>("medium");
  const [frameMode, setFrameMode] = useState<"macos" | "clean">("macos");
  const [windowTitle, setWindowTitle] = useState("kamay.vesla.lat");
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);

  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  function loadImageFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageSrc(reader.result);
        setImageName(file.name.replace(/\.[^.]+$/, "") || "captura");
        setFeedback("Imagen cargada en el lienzo.");
      }
    };
    reader.readAsDataURL(file);
  }

  // Soporte global de Ctrl+V / Cmd+V para pegar capturas del portapapeles
  useEffect(() => {
    function handlePaste(e: ClipboardEvent) {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            loadImageFile(file);
            setFeedback("Captura pegada desde el portapapeles.");
          }
          break;
        }
      }
    }
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  async function handleExportPng() {
    if (!stageRef.current || !imageSrc) return;
    setExporting(true);
    setFeedback(null);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(stageRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = `${imageName}-mockup.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setFeedback("PNG en alta resolución (2x) descargado.");
    } catch {
      setFeedback("No se pudo exportar la imagen. Intenta con otra captura.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Panel de controles */}
      <aside className="space-y-5 rounded-lg border border-[#E4E4E7] bg-white p-5 lg:col-span-4">
        {/* Fondo */}
        <div>
          <span className="block text-xs font-semibold text-[#0A0A0A]">Fondo degradado</span>
          <div className="mt-2.5 grid grid-cols-4 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setPresetId(preset.id)}
                title={preset.name}
                aria-label={`Fondo ${preset.name}`}
                className={`h-10 rounded-md border transition-transform ${
                  presetId === preset.id
                    ? "scale-105 border-[#0A0A0A] ring-2 ring-[#0A0A0A]"
                    : "border-[#E4E4E7] hover:scale-105"
                }`}
                style={{ background: preset.css }}
              />
            ))}
          </div>
        </div>

        {/* Marco */}
        <div>
          <span className="block text-xs font-semibold text-[#0A0A0A]">Marco de ventana</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFrameMode("macos")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                frameMode === "macos"
                  ? "bg-[#0A0A0A] text-white"
                  : "border border-[#E4E4E7] bg-white text-slate-600 hover:bg-[#FAFAFA]"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Ventana macOS</span>
            </button>
            <button
              type="button"
              onClick={() => setFrameMode("clean")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                frameMode === "clean"
                  ? "bg-[#0A0A0A] text-white"
                  : "border border-[#E4E4E7] bg-white text-slate-600 hover:bg-[#FAFAFA]"
              }`}
            >
              <Square className="h-3.5 w-3.5" />
              <span>Limpio</span>
            </button>
          </div>
          {frameMode === "macos" && (
            <input
              type="text"
              value={windowTitle}
              onChange={(e) => setWindowTitle(e.target.value)}
              placeholder="Título de la barra (opcional)"
              className="mt-2 h-9 w-full rounded-lg border border-[#E4E4E7] px-3 text-xs text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
            />
          )}
        </div>

        {/* Padding */}
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <label htmlFor="mockup-padding">Margen interno (padding)</label>
            <span className="tabular-nums text-slate-500">{padding} px</span>
          </div>
          <input
            id="mockup-padding"
            type="range"
            min={16}
            max={96}
            step={4}
            value={padding}
            onChange={(e) => setPadding(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </div>

        {/* Border radius */}
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <label htmlFor="mockup-radius">Bordes redondeados</label>
            <span className="tabular-nums text-slate-500">{radius} px</span>
          </div>
          <input
            id="mockup-radius"
            type="range"
            min={0}
            max={28}
            step={2}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </div>

        {/* Sombra */}
        <div>
          <span className="block text-xs font-semibold text-[#0A0A0A]">Sombra</span>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {(
              [
                { id: "none", label: "Sin" },
                { id: "soft", label: "Suave" },
                { id: "medium", label: "Media" },
                { id: "deep", label: "Fuerte" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setShadow(opt.id)}
                className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  shadow === opt.id
                    ? "bg-[#0A0A0A] text-white"
                    : "border border-[#E4E4E7] bg-white text-slate-600 hover:bg-[#FAFAFA]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Botón exportar */}
        <div className="space-y-2 border-t border-[#EFEFEF] pt-4">
          <button
            type="button"
            disabled={!imageSrc || exporting}
            onClick={() => void handleExportPng()}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0A0A0A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span>Exportar PNG (HD 2x)</span>
          </button>

          {imageSrc && (
            <button
              type="button"
              onClick={() => {
                setImageSrc(null);
                setFeedback(null);
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-[#FAFAFA]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Cambiar captura</span>
            </button>
          )}
        </div>
      </aside>

      {/* Lienzo interactivo */}
      <div className="flex flex-col gap-3 lg:col-span-8">
        {feedback && (
          <div className="flex items-center gap-2 rounded-md border border-[#059669]/30 bg-[#ECFDF5] px-4 py-2.5 text-xs font-medium text-[#047857]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
            <span>{feedback}</span>
          </div>
        )}

        <div className="flex min-h-[420px] items-center justify-center overflow-auto rounded-lg border border-[#E4E4E7] bg-[#F5F4F0] p-4 sm:p-6">
          {!imageSrc ? (
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) loadImageFile(file);
              }}
              className="flex w-full max-w-lg cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#D4D4D8] bg-white px-8 py-16 text-center transition-colors hover:border-[#0A0A0A] hover:bg-[#F5F4F0]"
            >
              <Upload className="h-8 w-8 text-[#0A0A0A]" />
              <span className="mt-4 text-sm font-semibold text-[#0A0A0A]">
                Arrastra una captura aquí o haz clic para subirla
              </span>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                <ClipboardPaste className="h-3.5 w-3.5 text-[#0A0A0A]" />
                También puedes pegar directo con Ctrl+V / ⌘V
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) loadImageFile(file);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
          ) : (
            <div
              ref={stageRef}
              className="inline-flex max-w-full items-center justify-center overflow-hidden"
              style={{
                background: activePreset.css,
                padding: `${padding}px`,
                borderRadius: "16px",
              }}
            >
              <div
                className="overflow-hidden bg-white"
                style={{
                  borderRadius: `${radius}px`,
                  boxShadow: SHADOW_MAP[shadow],
                }}
              >
                {frameMode === "macos" && (
                  <div className="flex h-9 items-center justify-between border-b border-[#E4E4E7] bg-[#F5F4F0] px-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                      <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                      <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
                    </div>
                    {windowTitle && (
                      <span className="truncate px-3 text-[11px] font-medium text-slate-500">
                        {windowTitle}
                      </span>
                    )}
                    <span className="w-10" aria-hidden="true" />
                  </div>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageSrc}
                  alt="Vista previa de captura maquetada"
                  className="block max-h-[540px] max-w-full object-contain"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
