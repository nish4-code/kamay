"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  FilePlus2,
  Scissors,
  Image as ImageIcon,
  PenTool,
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

type PdfTab = "merge" | "split" | "images" | "sign";

interface PdfFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number | null;
}

interface ImageItem {
  id: string;
  file: File;
  name: string;
  size: number;
  previewUrl: string;
}

type SignPosition = "bottom-right" | "bottom-center" | "bottom-left" | "top-right";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function triggerBlobDownload(bytes: Uint8Array, filename: string) {
  const safeCopy = new Uint8Array(bytes);
  const blob = new Blob([safeCopy.buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parsePageRanges(input: string, maxPages: number): { pages: number[]; error: string | null } {
  const cleaned = input.trim();
  if (!cleaned) return { pages: [], error: "Ingresa al menos una página o rango (ej. 1-3, 5)." };

  const parts = cleaned.split(",").map((p) => p.trim()).filter(Boolean);
  const result = new Set<number>();

  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const page = parseInt(part, 10);
      if (page < 1 || page > maxPages) {
        return { pages: [], error: `La página ${page} está fuera del rango (1 a ${maxPages}).` };
      }
      result.add(page);
    } else if (/^\d+\s*-\s*\d+$/.test(part)) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (start < 1 || end > maxPages || start > end) {
        return {
          pages: [],
          error: `Rango inválido "${part}". Usa valores entre 1 y ${maxPages} en orden ascendente.`,
        };
      }
      for (let i = start; i <= end; i++) {
        result.add(i);
      }
    } else {
      return { pages: [], error: `Formato no reconocido: "${part}". Usa números y guiones (ej. 1-3, 5).` };
    }
  }

  return { pages: Array.from(result).sort((a, b) => a - b), error: null };
}

export function PdfSuite() {
  const [activeTab, setActiveTab] = useState<PdfTab>("merge");
  const [status, setStatus] = useState<{ type: "idle" | "loading" | "success" | "error"; message: string }>({
    type: "idle",
    message: "",
  });

  // --- MERGE STATE ---
  const [mergeFiles, setMergeFiles] = useState<PdfFileItem[]>([]);

  // --- SPLIT STATE ---
  const [splitFile, setSplitFile] = useState<PdfFileItem | null>(null);
  const [splitRange, setSplitRange] = useState("1");

  // --- IMAGES TO PDF STATE ---
  const [imageItems, setImageItems] = useState<ImageItem[]>([]);
  const [imagePageMode, setImagePageMode] = useState<"a4" | "original">("a4");

  // --- SIGN PDF STATE ---
  const [signFile, setSignFile] = useState<PdfFileItem | null>(null);
  const [signPage, setSignPage] = useState(1);
  const [signPosition, setSignPosition] = useState<SignPosition>("bottom-right");
  const [signScale, setSignScale] = useState(28);
  const [signInkColor, setSignInkColor] = useState("#0A0A0A");
  const [hasSignature, setHasSignature] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      imageItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [imageItems]);

  // Helper to read PDF page count dynamically
  async function inspectPdf(file: File): Promise<number | null> {
    try {
      const { PDFDocument } = await import("pdf-lib");
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      return doc.getPageCount();
    } catch {
      return null;
    }
  }

  // --- MERGE HANDLERS ---
  async function handleAddMergeFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setStatus({ type: "idle", message: "" });
    const pdfs = Array.from(fileList).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (pdfs.length === 0) {
      setStatus({ type: "error", message: "Selecciona únicamente archivos con extensión .pdf." });
      return;
    }
    const items: PdfFileItem[] = await Promise.all(
      pdfs.map(async (file) => ({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        name: file.name,
        size: file.size,
        pageCount: await inspectPdf(file),
      }))
    );
    setMergeFiles((prev) => [...prev, ...items]);
  }

  function moveMergeFile(index: number, direction: -1 | 1) {
    setMergeFiles((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  async function handleMergeDownload() {
    if (mergeFiles.length < 2) {
      setStatus({ type: "error", message: "Sube al menos 2 archivos PDF para unirlos." });
      return;
    }
    setStatus({ type: "loading", message: "Uniendo documentos en tu navegador..." });
    try {
      const { PDFDocument } = await import("pdf-lib");
      const mergedPdf = await PDFDocument.create();

      for (const item of mergeFiles) {
        const buffer = await item.file.arrayBuffer();
        const srcDoc = await PDFDocument.load(buffer);
        const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const outBytes = await mergedPdf.save();
      triggerBlobDownload(outBytes, "kamay-unido.pdf");
      setStatus({
        type: "success",
        message: `PDF unido descargado (${mergedPdf.getPageCount()} páginas en total).`,
      });
    } catch {
      setStatus({
        type: "error",
        message: "No se pudo unir alguno de los PDFs. Verifica que no estén protegidos con contraseña.",
      });
    }
  }

  // --- SPLIT HANDLERS ---
  async function handleSelectSplitFile(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setStatus({ type: "error", message: "Selecciona un archivo PDF válido." });
      return;
    }
    setStatus({ type: "idle", message: "" });
    const count = await inspectPdf(file);
    setSplitFile({
      id: `${file.name}-${Date.now()}`,
      file,
      name: file.name,
      size: file.size,
      pageCount: count,
    });
    setSplitRange(count && count > 1 ? `1-${Math.min(2, count)}` : "1");
  }

  async function handleSplitDownload() {
    if (!splitFile || !splitFile.pageCount) return;
    const { pages, error } = parsePageRanges(splitRange, splitFile.pageCount);
    if (error) {
      setStatus({ type: "error", message: error });
      return;
    }

    setStatus({ type: "loading", message: "Extrayendo páginas seleccionadas..." });
    try {
      const { PDFDocument } = await import("pdf-lib");
      const buffer = await splitFile.file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buffer);
      const outDoc = await PDFDocument.create();
      const zeroBased = pages.map((p) => p - 1);
      const copied = await outDoc.copyPages(srcDoc, zeroBased);
      copied.forEach((page) => outDoc.addPage(page));
      const outBytes = await outDoc.save();
      const baseName = splitFile.name.replace(/\.pdf$/i, "");
      triggerBlobDownload(outBytes, `${baseName}-extraido.pdf`);
      setStatus({
        type: "success",
        message: `Se extrajeron ${pages.length} página(s) correctamente.`,
      });
    } catch {
      setStatus({
        type: "error",
        message: "No se pudo procesar el PDF. Asegúrate de que no tenga cifrado o contraseña.",
      });
    }
  }

  // --- IMAGES TO PDF HANDLERS ---
  function handleAddImages(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setStatus({ type: "idle", message: "" });
    const valid = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (valid.length === 0) {
      setStatus({ type: "error", message: "Selecciona archivos de imagen (JPG, PNG o WebP)." });
      return;
    }
    const items: ImageItem[] = valid.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      name: file.name,
      size: file.size,
      previewUrl: URL.createObjectURL(file),
    }));
    setImageItems((prev) => [...prev, ...items]);
  }

  function moveImageItem(index: number, direction: -1 | 1) {
    setImageItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  async function fileToPngBytes(file: File): Promise<Uint8Array> {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas no disponible");
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Error al convertir imagen");
    return new Uint8Array(await blob.arrayBuffer());
  }

  async function handleImagesToPdfDownload() {
    if (imageItems.length === 0) {
      setStatus({ type: "error", message: "Agrega al menos una imagen para crear el PDF." });
      return;
    }
    setStatus({ type: "loading", message: "Generando documento PDF..." });
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.create();

      for (const item of imageItems) {
        let embedded;
        const mime = item.file.type.toLowerCase();
        if (mime === "image/jpeg" || mime === "image/jpg") {
          embedded = await pdfDoc.embedJpg(await item.file.arrayBuffer());
        } else if (mime === "image/png") {
          embedded = await pdfDoc.embedPng(await item.file.arrayBuffer());
        } else {
          const pngBytes = await fileToPngBytes(item.file);
          embedded = await pdfDoc.embedPng(pngBytes);
        }

        if (imagePageMode === "original") {
          const page = pdfDoc.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: embedded.width,
            height: embedded.height,
          });
        } else {
          // A4 portrait (595.28 x 841.89 pt) with 28pt margin
          const a4Width = 595.28;
          const a4Height = 841.89;
          const margin = 28;
          const maxW = a4Width - margin * 2;
          const maxH = a4Height - margin * 2;
          const scale = Math.min(maxW / embedded.width, maxH / embedded.height, 1);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          const page = pdfDoc.addPage([a4Width, a4Height]);
          page.drawImage(embedded, {
            x: (a4Width - drawW) / 2,
            y: (a4Height - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      const outBytes = await pdfDoc.save();
      triggerBlobDownload(outBytes, "kamay-imagenes.pdf");
      setStatus({
        type: "success",
        message: `PDF generado con ${imageItems.length} imagen(es).`,
      });
    } catch {
      setStatus({
        type: "error",
        message: "Ocurrió un error al convertir las imágenes. Prueba con archivos JPG o PNG estándar.",
      });
    }
  }

  // --- SIGN PDF HANDLERS ---
  async function handleSelectSignFile(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setStatus({ type: "error", message: "Selecciona un archivo PDF válido." });
      return;
    }
    setStatus({ type: "idle", message: "" });
    const count = await inspectPdf(file);
    setSignFile({
      id: `${file.name}-${Date.now()}`,
      file,
      name: file.name,
      size: file.size,
      pageCount: count,
    });
    setSignPage(count ?? 1);
  }

  function getCanvasCoords(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = getCanvasCoords(e);
    setHasSignature(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !lastPointRef.current) return;

    const current = getCanvasCoords(e);
    ctx.strokeStyle = signInkColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(current.x, current.y);
    ctx.stroke();
    lastPointRef.current = current;
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    isDrawingRef.current = false;
    lastPointRef.current = null;
    canvasRef.current?.releasePointerCapture(e.pointerId);
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  }

  async function handleSignDownload() {
    if (!signFile) {
      setStatus({ type: "error", message: "Primero selecciona el archivo PDF que deseas firmar." });
      return;
    }
    if (!hasSignature || !canvasRef.current) {
      setStatus({ type: "error", message: "Dibuja tu firma en el recuadro antes de estamparla." });
      return;
    }

    setStatus({ type: "loading", message: "Estampando firma en el documento..." });
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfBytes = await signFile.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const totalPages = pdfDoc.getPageCount();
      const targetIndex = Math.min(Math.max(1, signPage), totalPages) - 1;
      const page = pdfDoc.getPage(targetIndex);

      const pngDataUrl = canvasRef.current.toDataURL("image/png");
      const pngBytes = await fetch(pngDataUrl).then((res) => res.arrayBuffer());
      const sigImage = await pdfDoc.embedPng(pngBytes);

      const { width: pageW, height: pageH } = page.getSize();
      const margin = 36;
      const targetW = pageW * (signScale / 100);
      const aspect = sigImage.height / sigImage.width;
      const targetH = targetW * aspect;

      let x = pageW - targetW - margin;
      let y = margin;

      if (signPosition === "bottom-left") {
        x = margin;
        y = margin;
      } else if (signPosition === "bottom-center") {
        x = (pageW - targetW) / 2;
        y = margin;
      } else if (signPosition === "top-right") {
        x = pageW - targetW - margin;
        y = pageH - targetH - margin;
      }

      page.drawImage(sigImage, { x, y, width: targetW, height: targetH });

      const outBytes = await pdfDoc.save();
      const baseName = signFile.name.replace(/\.pdf$/i, "");
      triggerBlobDownload(outBytes, `${baseName}-firmado.pdf`);
      setStatus({
        type: "success",
        message: `Firma estampada en la página ${targetIndex + 1} y PDF descargado.`,
      });
    } catch {
      setStatus({
        type: "error",
        message: "No se pudo firmar el PDF. Comprueba que el archivo no esté protegido contra edición.",
      });
    }
  }

  const tabs: Array<{ id: PdfTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "merge", label: "Unir PDFs", icon: FilePlus2 },
    { id: "split", label: "Dividir / Extraer", icon: Scissors },
    { id: "images", label: "Imágenes a PDF", icon: ImageIcon },
    { id: "sign", label: "Firmar PDF", icon: PenTool },
  ];

  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white">
      {/* Tabs */}
      <div
        className="flex flex-wrap gap-1 border-b border-[#E4E4E7] px-3 py-3 sm:px-5"
        role="tablist"
        aria-label="Herramientas PDF"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(tab.id);
                setStatus({ type: "idle", message: "" });
              }}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#0A0A0A] text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#0A0A0A]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Workspace Body */}
      <div className="p-5 sm:p-7">
        {/* Status Banner */}
        {status.type !== "idle" && (
          <div
            role="status"
            className={`mb-6 flex items-center gap-2.5 rounded-md border px-4 py-3 text-sm ${
              status.type === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : status.type === "success"
                ? "border-[#059669]/30 bg-[#ECFDF5] text-[#047857]"
                : "border-[#E4E4E7] bg-[#FAFAFA] text-[#0A0A0A]"
            }`}
          >
            {status.type === "loading" && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
            {status.type === "success" && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />}
            {status.type === "error" && <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />}
            <span>{status.message}</span>
          </div>
        )}

        {/* TAB 1: UNIR PDFs */}
        {activeTab === "merge" && (
          <div className="space-y-6">
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleAddMergeFiles(e.dataTransfer.files);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-6 py-10 text-center transition-colors hover:border-[#0A0A0A] hover:bg-[#F5F4F0]"
            >
              <Upload className="h-7 w-7 text-[#0A0A0A]" />
              <span className="mt-3 text-sm font-semibold text-[#0A0A0A]">
                Arrastra tus archivos PDF aquí o haz clic para seleccionarlos
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Puedes añadir varios archivos y reordenarlos antes de fusionarlos.
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                multiple
                onChange={(e) => {
                  void handleAddMergeFiles(e.target.files);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>

            {mergeFiles.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#0A0A0A] tabular-nums">
                    {mergeFiles.length} archivo(s) listos para unir
                  </p>
                  <button
                    type="button"
                    onClick={() => setMergeFiles([])}
                    className="text-xs font-medium text-slate-500 hover:text-red-600"
                  >
                    Vaciar lista
                  </button>
                </div>

                <ul className="divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-white">
                  {mergeFiles.map((item, idx) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#0A0A0A]">{item.name}</p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatBytes(item.size)}
                          {item.pageCount ? ` • ${item.pageCount} pág.` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveMergeFile(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Subir archivo"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveMergeFile(idx, 1)}
                          disabled={idx === mergeFiles.length - 1}
                          aria-label="Bajar archivo"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMergeFiles((prev) => prev.filter((f) => f.id !== item.id))}
                          aria-label="Eliminar archivo"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={mergeFiles.length < 2 || status.type === "loading"}
                    onClick={() => void handleMergeDownload()}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0A0A0A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {status.type === "loading" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    <span>Unir y descargar PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DIVIDIR / EXTRAER */}
        {activeTab === "split" && (
          <div className="space-y-6">
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleSelectSplitFile(e.dataTransfer.files);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-6 py-10 text-center transition-colors hover:border-[#0A0A0A] hover:bg-[#F5F4F0]"
            >
              <Upload className="h-7 w-7 text-[#0A0A0A]" />
              <span className="mt-3 text-sm font-semibold text-[#0A0A0A]">
                {splitFile ? splitFile.name : "Sube el PDF del que deseas extraer páginas"}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                {splitFile && splitFile.pageCount
                  ? `${formatBytes(splitFile.size)} • ${splitFile.pageCount} páginas detectadas`
                  : "Arrastra un archivo .pdf o haz clic aquí"}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  void handleSelectSplitFile(e.target.files);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>

            {splitFile && splitFile.pageCount && (
              <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-5">
                <label htmlFor="split-range" className="block text-sm font-medium text-[#0A0A0A]">
                  Páginas o rangos a extraer (documento de {splitFile.pageCount} páginas)
                </label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                  <input
                    id="split-range"
                    type="text"
                    value={splitRange}
                    onChange={(e) => setSplitRange(e.target.value)}
                    placeholder="Ej. 1-3, 5, 8-10"
                    className="h-11 flex-1 rounded-md border border-[#D4D4D8] bg-white px-3.5 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-black/10"
                  />
                  <button
                    type="button"
                    disabled={status.type === "loading"}
                    onClick={() => void handleSplitDownload()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#0A0A0A] px-5 text-sm font-medium text-white transition-colors hover:bg-black disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    <span>Extraer y descargar</span>
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Separa páginas individuales con comas y rangos con guion. Ejemplo: <code className="rounded bg-slate-200/70 px-1 py-0.5 text-slate-700">1-3, 5</code>.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: IMÁGENES A PDF */}
        {activeTab === "images" && (
          <div className="space-y-6">
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleAddImages(e.dataTransfer.files);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-6 py-10 text-center transition-colors hover:border-[#0A0A0A] hover:bg-[#F5F4F0]"
            >
              <ImageIcon className="h-7 w-7 text-[#0A0A0A]" />
              <span className="mt-3 text-sm font-semibold text-[#0A0A0A]">
                Arrastra imágenes JPG, PNG o WebP o haz clic para añadirlas
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Cada imagen se convertirá en una página del documento PDF final.
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => {
                  handleAddImages(e.target.files);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>

            {imageItems.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-[#0A0A0A]">Ajuste de página:</span>
                    <button
                      type="button"
                      onClick={() => setImagePageMode("a4")}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        imagePageMode === "a4"
                          ? "bg-[#0A0A0A] text-white"
                          : "border border-[#E4E4E7] bg-white text-slate-600 hover:bg-[#FAFAFA]"
                      }`}
                    >
                      Hoja A4 (con margen)
                    </button>
                    <button
                      type="button"
                      onClick={() => setImagePageMode("original")}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        imagePageMode === "original"
                          ? "bg-[#0A0A0A] text-white"
                          : "border border-[#E4E4E7] bg-white text-slate-600 hover:bg-[#FAFAFA]"
                      }`}
                    >
                      Tamaño original
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      imageItems.forEach((i) => URL.revokeObjectURL(i.previewUrl));
                      setImageItems([]);
                    }}
                    className="text-xs font-medium text-slate-500 hover:text-red-600"
                  >
                    Limpiar imágenes
                  </button>
                </div>

                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {imageItems.map((item, idx) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-[#E4E4E7] bg-white p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.previewUrl}
                          alt={item.name}
                          className="h-12 w-12 shrink-0 rounded-lg border border-[#E4E4E7] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#0A0A0A]">{item.name}</p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            Página {idx + 1} • {formatBytes(item.size)}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImageItem(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Subir imagen"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImageItem(idx, 1)}
                          disabled={idx === imageItems.length - 1}
                          aria-label="Bajar imagen"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            URL.revokeObjectURL(item.previewUrl);
                            setImageItems((prev) => prev.filter((i) => i.id !== item.id));
                          }}
                          aria-label="Quitar imagen"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={status.type === "loading"}
                    onClick={() => void handleImagesToPdfDownload()}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0A0A0A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    <span>Convertir y descargar PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FIRMAR PDF */}
        {activeTab === "sign" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Paso 1: Subir PDF y configurar posición */}
            <div className="space-y-5 lg:col-span-5">
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleSelectSignFile(e.dataTransfer.files);
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-5 py-7 text-center transition-colors hover:border-[#0A0A0A] hover:bg-[#F5F4F0]"
              >
                <Upload className="h-6 w-6 text-[#0A0A0A]" />
                <span className="mt-2.5 text-sm font-semibold text-[#0A0A0A]">
                  {signFile ? signFile.name : "Seleccionar PDF a firmar"}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {signFile && signFile.pageCount
                    ? `${formatBytes(signFile.size)} • ${signFile.pageCount} página(s)`
                    : "Sube un archivo .pdf"}
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => {
                    void handleSelectSignFile(e.target.files);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
              </label>

              <div className="space-y-4 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                <div>
                  <label htmlFor="sign-page" className="block text-xs font-medium text-slate-700">
                    Página donde estampar la firma {signFile?.pageCount ? `(1 a ${signFile.pageCount})` : ""}
                  </label>
                  <input
                    id="sign-page"
                    type="number"
                    min={1}
                    max={signFile?.pageCount ?? 999}
                    value={signPage}
                    onChange={(e) => setSignPage(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#D4D4D8] bg-white px-3 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-700">Posición en la hoja</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "bottom-right", label: "Inferior derecha" },
                        { id: "bottom-center", label: "Inferior centro" },
                        { id: "bottom-left", label: "Inferior izquierda" },
                        { id: "top-right", label: "Superior derecha" },
                      ] as const
                    ).map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => setSignPosition(pos.id)}
                        className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                          signPosition === pos.id
                            ? "bg-[#0A0A0A] text-white"
                            : "border border-[#E4E4E7] bg-white text-slate-600 hover:bg-[#FAFAFA]"
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="sign-scale">Tamaño de la firma</label>
                    <span className="tabular-nums text-slate-500">{signScale}% del ancho</span>
                  </div>
                  <input
                    id="sign-scale"
                    type="range"
                    min={14}
                    max={48}
                    value={signScale}
                    onChange={(e) => setSignScale(Number(e.target.value))}
                    className="mt-2 w-full"
                  />
                </div>
              </div>
            </div>

            {/* Paso 2: Canvas de firma */}
            <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#0A0A0A]">Dibuja tu firma aquí</span>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      {[
                        { color: "#0A0A0A", label: "Negro" },
                        { color: "#1D4ED8", label: "Azul tinta" },
                      ].map((ink) => (
                        <button
                          key={ink.color}
                          type="button"
                          onClick={() => setSignInkColor(ink.color)}
                          aria-label={`Color ${ink.label}`}
                          className={`h-6 w-6 rounded-full border-2 transition-transform ${
                            signInkColor === ink.color ? "scale-110 border-[#0A0A0A]" : "border-[#D4D4D8]"
                          }`}
                          style={{ backgroundColor: ink.color }}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={clearSignature}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-[#FAFAFA]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Limpiar
                    </button>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-md border border-[#D4D4D8] bg-white">
                  <canvas
                    ref={canvasRef}
                    width={640}
                    height={240}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="h-56 w-full cursor-crosshair touch-none"
                  />
                  {!hasSignature && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400">
                      Usa el mouse, trackpad o dedo para firmar
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!signFile || !hasSignature || status.type === "loading"}
                  onClick={() => void handleSignDownload()}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0A0A0A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  <span>Estampar firma y descargar PDF</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
