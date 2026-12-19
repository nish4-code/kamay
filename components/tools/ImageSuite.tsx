"use client";

import React, { useState, useEffect } from "react";
import {
  Upload,
  Download,
  Trash2,
  Loader2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

type OutputFormat = "image/webp" | "image/jpeg" | "image/png";

interface ProcessedImage {
  id: string;
  originalFile: File;
  originalSize: number;
  previewUrl: string;
  outputBlob: Blob | null;
  outputUrl: string | null;
  outputSize: number | null;
  outputWidth: number | null;
  outputHeight: number | null;
  processing: boolean;
  error: string | null;
}

const FORMAT_META: Record<OutputFormat, { label: string; ext: string }> = {
  "image/webp": { label: "WebP", ext: "webp" },
  "image/jpeg": { label: "JPG", ext: "jpg" },
  "image/png": { label: "PNG", ext: "png" },
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function convertWithCanvas(
  file: File,
  format: OutputFormat,
  quality: number,
  maxWidth: number
): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  let targetW = bitmap.width;
  let targetH = bitmap.height;

  if (maxWidth > 0 && targetW > maxWidth) {
    const ratio = maxWidth / targetW;
    targetW = Math.round(targetW * ratio);
    targetH = Math.round(targetH * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("No se pudo inicializar Canvas 2D.");
  }

  if (format === "image/jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, targetW, targetH);
  }

  // Al re-dibujar en canvas se descartan automáticamente todos los metadatos EXIF/GPS
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, format, format === "image/png" ? undefined : quality)
  );
  if (!blob) throw new Error("Error al codificar la imagen.");
  return { blob, width: targetW, height: targetH };
}

export function ImageSuite() {
  const [items, setItems] = useState<ProcessedImage[]>([]);
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [quality, setQuality] = useState(82);
  const [stripExif, setStripExif] = useState(true);
  const [maxWidth, setMaxWidth] = useState(0);

  // Limpiar URLs de objeto al desmontar
  useEffect(() => {
    return () => {
      items.forEach((item) => {
        URL.revokeObjectURL(item.previewUrl);
        if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function processSingleItem(
    file: File,
    targetFormat: OutputFormat,
    targetQuality: number,
    removeExif: boolean,
    targetMaxWidth: number
  ): Promise<{ blob: Blob; width: number; height: number }> {
    const q = targetQuality / 100;

    // Si el usuario pide quitar EXIF o convertir a WebP/PNG/JPG exacto, canvas garantiza conversión limpia + 0 EXIF.
    // Si además quiere compresión agresiva sin cambiar de formato JPG/WebP, combinamos con browser-image-compression dinámicamente.
    if (!removeExif && file.type === targetFormat) {
      const imageCompression = (await import("browser-image-compression")).default;
      const compressed = await imageCompression(file, {
        initialQuality: q,
        maxWidthOrHeight: targetMaxWidth > 0 ? targetMaxWidth : undefined,
        useWebWorker: true,
        preserveExif: true,
        fileType: targetFormat,
      });
      const bmp = await createImageBitmap(compressed);
      const dims = { width: bmp.width, height: bmp.height };
      bmp.close();
      return { blob: compressed, ...dims };
    }

    return convertWithCanvas(file, targetFormat, q, targetMaxWidth);
  }

  async function runConversionForIds(
    targetItems: ProcessedImage[],
    targetFormat: OutputFormat,
    targetQuality: number,
    removeExif: boolean,
    targetMaxWidth: number
  ) {
    for (const item of targetItems) {
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, processing: true, error: null } : it))
      );
      try {
        const result = await processSingleItem(
          item.originalFile,
          targetFormat,
          targetQuality,
          removeExif,
          targetMaxWidth
        );
        const outUrl = URL.createObjectURL(result.blob);
        setItems((prev) =>
          prev.map((it) => {
            if (it.id !== item.id) return it;
            if (it.outputUrl) URL.revokeObjectURL(it.outputUrl);
            return {
              ...it,
              outputBlob: result.blob,
              outputUrl: outUrl,
              outputSize: result.blob.size,
              outputWidth: result.width,
              outputHeight: result.height,
              processing: false,
            };
          })
        );
      } catch {
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? { ...it, processing: false, error: "No se pudo procesar esta imagen." }
              : it
          )
        );
      }
    }
  }

  async function handleAddFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const valid = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (valid.length === 0) return;

    const newItems: ProcessedImage[] = valid.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      originalFile: file,
      originalSize: file.size,
      previewUrl: URL.createObjectURL(file),
      outputBlob: null,
      outputUrl: null,
      outputSize: null,
      outputWidth: null,
      outputHeight: null,
      processing: true,
      error: null,
    }));

    setItems((prev) => [...prev, ...newItems]);
    await runConversionForIds(newItems, format, quality, stripExif, maxWidth);
  }

  async function handleReprocessAll() {
    if (items.length === 0) return;
    await runConversionForIds(items, format, quality, stripExif, maxWidth);
  }

  function downloadItem(item: ProcessedImage) {
    if (!item.outputUrl) return;
    const base = item.originalFile.name.replace(/\.[^.]+$/, "");
    const ext = FORMAT_META[format].ext;
    const a = document.createElement("a");
    a.href = item.outputUrl;
    a.download = `${base}-kamay.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  const totalOriginal = items.reduce((acc, it) => acc + it.originalSize, 0);
  const totalOutput = items.reduce((acc, it) => acc + (it.outputSize ?? it.originalSize), 0);
  const totalSavedPct =
    totalOriginal > 0 ? Math.round(((totalOriginal - totalOutput) / totalOriginal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Barra de controles */}
      <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-end">
          {/* Formato */}
          <div className="md:col-span-3">
            <span className="block text-xs font-semibold text-[#0A0A0A]">Formato de salida</span>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {(Object.keys(FORMAT_META) as OutputFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`rounded-lg py-2 text-xs font-medium transition-colors ${
                    format === fmt
                      ? "bg-[#0A0A0A] text-white"
                      : "border border-[#E4E4E7] bg-white text-slate-600 hover:bg-[#FAFAFA]"
                  }`}
                >
                  {FORMAT_META[fmt].label}
                </button>
              ))}
            </div>
          </div>

          {/* Calidad */}
          <div className="md:col-span-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0A0A0A]">
              <label htmlFor="img-quality">Calidad</label>
              <span className="tabular-nums text-slate-500">
                {format === "image/png" ? "Sin pérdida" : `${quality}%`}
              </span>
            </div>
            <input
              id="img-quality"
              type="range"
              min={20}
              max={100}
              disabled={format === "image/png"}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-3 w-full disabled:opacity-40"
            />
          </div>

          {/* Ancho máximo */}
          <div className="md:col-span-2">
            <label htmlFor="img-maxw" className="block text-xs font-semibold text-[#0A0A0A]">
              Ancho máximo
            </label>
            <select
              id="img-maxw"
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value))}
              className="mt-2 h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 text-xs text-[#0A0A0A]"
            >
              <option value={0}>Original</option>
              <option value={1920}>1920 px (Full HD)</option>
              <option value={1280}>1280 px (Web)</option>
              <option value={800}>800 px (Ligero)</option>
            </select>
          </div>

          {/* EXIF + Botón aplicar */}
          <div className="flex flex-col justify-between gap-2 md:col-span-4 md:flex-row md:items-center">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={stripExif}
                onChange={(e) => setStripExif(e.target.checked)}
                className="h-4 w-4 rounded border-[#D4D4D8]"
              />
              <span>Quitar metadatos EXIF</span>
            </label>

            {items.length > 0 && (
              <button
                type="button"
                onClick={() => void handleReprocessAll()}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0A0A0A] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Aplicar cambios</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Zona de carga */}
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleAddFiles(e.dataTransfer.files);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#D4D4D8] bg-white px-6 py-11 text-center transition-colors hover:border-[#0A0A0A] hover:bg-[#F5F4F0]"
      >
        <Upload className="h-7 w-7 text-[#0A0A0A]" />
        <span className="mt-3 text-sm font-semibold text-[#0A0A0A]">
          Arrastra una o varias imágenes aquí o haz clic para seleccionarlas
        </span>
        <span className="mt-1 text-xs text-slate-500">
          Se convertirán automáticamente a {FORMAT_META[format].label}
          {stripExif ? " sin metadatos EXIF/GPS" : ""}.
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            void handleAddFiles(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
        />
      </label>

      {/* Resultados */}
      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E4E4E7] bg-white px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-3 tabular-nums">
              <span className="font-semibold text-[#0A0A0A]">{items.length} imagen(es)</span>
              <span className="text-slate-500">
                Original: <strong>{formatBytes(totalOriginal)}</strong> → Optimizado:{" "}
                <strong className="text-[#0A0A0A]">{formatBytes(totalOutput)}</strong>
              </span>
              {totalSavedPct > 0 && (
                <span className="rounded bg-[#ECFDF5] px-2.5 py-0.5 font-semibold text-[#047857]">
                  -{totalSavedPct}% de peso
                </span>
              )}
              {stripExif && (
                <span className="inline-flex items-center gap-1 text-[#047857]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
                  EXIF eliminado
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                items.forEach((it) => {
                  URL.revokeObjectURL(it.previewUrl);
                  if (it.outputUrl) URL.revokeObjectURL(it.outputUrl);
                });
                setItems([]);
              }}
              className="font-medium text-slate-500 hover:text-red-600"
            >
              Limpiar lista
            </button>
          </div>

          <ul className="divide-y divide-[#E4E4E7] rounded-lg border border-[#E4E4E7] bg-white">
            {items.map((item) => {
              const savedPct =
                item.outputSize !== null
                  ? Math.round(((item.originalSize - item.outputSize) / item.originalSize) * 100)
                  : null;
              return (
                <li
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.outputUrl ?? item.previewUrl}
                      alt={item.originalFile.name}
                      className="h-14 w-14 shrink-0 rounded-md border border-[#E4E4E7] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#0A0A0A]">
                        {item.originalFile.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                        <span>{formatBytes(item.originalSize)}</span>
                        {item.outputSize !== null && (
                          <>
                            <span>→</span>
                            <span className="font-semibold text-[#0A0A0A]">
                              {formatBytes(item.outputSize)}
                            </span>
                            {savedPct !== null && (
                              <span
                                className={`rounded px-2 py-0.5 font-medium ${
                                  savedPct >= 0
                                    ? "bg-[#ECFDF5] text-[#047857]"
                                    : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}
                              </span>
                            )}
                          </>
                        )}
                        {item.outputWidth && item.outputHeight && (
                          <span>
                            ({item.outputWidth}×{item.outputHeight})
                          </span>
                        )}
                      </div>
                      {item.error && <p className="mt-1 text-xs text-red-600">{item.error}</p>}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={item.processing || !item.outputUrl}
                      onClick={() => downloadItem(item)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0A0A0A] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-black disabled:opacity-50"
                    >
                      {item.processing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      <span>Descargar {FORMAT_META[format].label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(item.previewUrl);
                        if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
                        setItems((prev) => prev.filter((it) => it.id !== item.id));
                      }}
                      aria-label="Eliminar imagen"
                      className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
