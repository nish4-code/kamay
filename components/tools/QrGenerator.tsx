"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Link2,
  Wifi,
  MessageCircle,
  Contact,
  Download,
  Upload,
  X,
  CheckCircle2,
} from "lucide-react";

type QrMode = "url" | "wifi" | "whatsapp" | "vcard";

function escapeWifiValue(v: string) {
  return v.replace(/([\\;,:"])/g, "\\$1");
}

export function QrGenerator() {
  const [mode, setMode] = useState<QrMode>("url");

  // URL / Texto
  const [urlText, setUrlText] = useState("https://kamay.vesla.lat");

  // WiFi
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiSecurity, setWifiSecurity] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [wifiHidden, setWifiHidden] = useState(false);

  // WhatsApp
  const [waPhone, setWaPhone] = useState("");
  const [waMessage, setWaMessage] = useState("");

  // vCard
  const [vcFirstName, setVcFirstName] = useState("");
  const [vcLastName, setVcLastName] = useState("");
  const [vcOrg, setVcOrg] = useState("");
  const [vcPhone, setVcPhone] = useState("");
  const [vcEmail, setVcEmail] = useState("");
  const [vcUrl, setVcUrl] = useState("");

  // Estilo
  const [fgColor, setFgColor] = useState("#0A0A0A");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const qrPayload = useMemo(() => {
    if (mode === "url") {
      return urlText.trim();
    }
    if (mode === "wifi") {
      if (!wifiSsid.trim()) return "";
      const ssid = escapeWifiValue(wifiSsid.trim());
      const pass = wifiSecurity === "nopass" ? "" : escapeWifiValue(wifiPassword);
      return `WIFI:T:${wifiSecurity};S:${ssid};P:${pass};H:${wifiHidden ? "true" : "false"};;`;
    }
    if (mode === "whatsapp") {
      const typed = waPhone.replace(/[^\d]/g, "");
      if (!typed) return "";
      // Prefijo de Perú (+51) por defecto: si el número tiene 9 dígitos o menos, se antepone 51
      const digits = typed.length > 9 && typed.startsWith("51") ? typed : `51${typed}`;
      const encoded = waMessage.trim() ? `?text=${encodeURIComponent(waMessage.trim())}` : "";
      return `https://wa.me/${digits}${encoded}`;
    }
    // vCard
    const fullName = `${vcFirstName.trim()} ${vcLastName.trim()}`.trim();
    if (!fullName && !vcPhone.trim() && !vcEmail.trim()) return "";
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${vcLastName.trim()};${vcFirstName.trim()};;;`,
      `FN:${fullName}`,
    ];
    if (vcOrg.trim()) lines.push(`ORG:${vcOrg.trim()}`);
    if (vcPhone.trim()) lines.push(`TEL;TYPE=CELL:${vcPhone.trim()}`);
    if (vcEmail.trim()) lines.push(`EMAIL:${vcEmail.trim()}`);
    if (vcUrl.trim()) lines.push(`URL:${vcUrl.trim()}`);
    lines.push("END:VCARD");
    return lines.join("\n");
  }, [
    mode,
    urlText,
    wifiSsid,
    wifiPassword,
    wifiSecurity,
    wifiHidden,
    waPhone,
    waMessage,
    vcFirstName,
    vcLastName,
    vcOrg,
    vcPhone,
    vcEmail,
    vcUrl,
  ]);

  // Render QR on canvas whenever payload or style changes
  useEffect(() => {
    let cancelled = false;

    async function renderCanvas() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (!qrPayload) {
        ctx.fillStyle = "#F5F4F0";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
      }

      try {
        const QRCode = await import("qrcode");
        if (cancelled) return;

        await QRCode.toCanvas(canvas, qrPayload, {
          width: 360,
          margin: 2,
          errorCorrectionLevel: logoDataUrl ? "H" : "M",
          color: {
            dark: fgColor,
            light: bgColor,
          },
        });

        if (logoDataUrl && !cancelled) {
          const img = new Image();
          img.onload = () => {
            if (cancelled) return;
            const logoSize = Math.round(canvas.width * 0.2);
            const pad = 8;
            const boxSize = logoSize + pad * 2;
            const boxX = (canvas.width - boxSize) / 2;
            const boxY = (canvas.height - boxSize) / 2;

            ctx.fillStyle = bgColor;
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxSize, boxSize, 10);
            ctx.fill();

            ctx.drawImage(img, boxX + pad, boxY + pad, logoSize, logoSize);
          };
          img.src = logoDataUrl;
        }
      } catch {
        // Error al codificar contenido demasiado largo
      }
    }

    void renderCanvas();
    return () => {
      cancelled = true;
    };
  }, [qrPayload, fgColor, bgColor, logoDataUrl]);

  function handleLogoUpload(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleDownloadPng() {
    if (!canvasRef.current || !qrPayload) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `kamay-qr-${mode}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadNotice("Código QR descargado en PNG.");
  }

  async function handleDownloadSvg() {
    if (!qrPayload) return;
    try {
      const QRCode = await import("qrcode");
      let svgString = await QRCode.toString(qrPayload, {
        type: "svg",
        margin: 2,
        width: 360,
        errorCorrectionLevel: logoDataUrl ? "H" : "M",
        color: {
          dark: fgColor,
          light: bgColor,
        },
      });

      if (logoDataUrl) {
        const viewBoxMatch = svgString.match(/viewBox="0 0 (\d+) (\d+)"/);
        const vbSize = viewBoxMatch ? parseInt(viewBoxMatch[1], 10) : 41;
        const logoSize = vbSize * 0.22;
        const pad = vbSize * 0.03;
        const boxSize = logoSize + pad * 2;
        const boxPos = (vbSize - boxSize) / 2;
        const imgPos = (vbSize - logoSize) / 2;
        const overlay = `<rect x="${boxPos}" y="${boxPos}" width="${boxSize}" height="${boxSize}" rx="${vbSize * 0.04}" fill="${bgColor}"/><image href="${logoDataUrl}" x="${imgPos}" y="${imgPos}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`;
        svgString = svgString.replace("</svg>", `${overlay}</svg>`);
      }

      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kamay-qr-${mode}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadNotice("Código QR vectorial descargado en SVG.");
    } catch {
      setDownloadNotice("No se pudo generar el archivo SVG.");
    }
  }

  const tabs: Array<{ id: QrMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "url", label: "URL / Texto", icon: Link2 },
    { id: "wifi", label: "WiFi", icon: Wifi },
    { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
    { id: "vcard", label: "vCard", icon: Contact },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Formulario de entrada y personalización */}
      <div className="rounded-lg border border-[#E4E4E7] bg-white lg:col-span-7">
        <div
          className="flex flex-wrap gap-1 border-b border-[#E4E4E7] px-3 py-3 sm:px-5"
          role="tablist"
          aria-label="Tipo de código QR"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(tab.id);
                  setDownloadNotice(null);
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

        <div className="space-y-6 p-5 sm:p-6">
          {/* Campos por modo */}
          {mode === "url" && (
            <div>
              <label htmlFor="qr-url" className="block text-sm font-medium text-[#0A0A0A]">
                Enlace web o texto libre
              </label>
              <textarea
                id="qr-url"
                rows={3}
                value={urlText}
                onChange={(e) => setUrlText(e.target.value)}
                placeholder="https://tusitio.com o cualquier texto"
                className="mt-2 w-full rounded-md border border-[#E4E4E7] p-3 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-black/10"
              />
            </div>
          )}

          {mode === "wifi" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="wifi-ssid" className="block text-xs font-medium text-slate-700">
                  Nombre de la red (SSID)
                </label>
                <input
                  id="wifi-ssid"
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="Ej. Oficina_Invitados"
                  className="mt-1.5 h-10 w-full rounded-md border border-[#E4E4E7] px-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="wifi-pass" className="block text-xs font-medium text-slate-700">
                  Contraseña
                </label>
                <input
                  id="wifi-pass"
                  type="text"
                  value={wifiPassword}
                  disabled={wifiSecurity === "nopass"}
                  onChange={(e) => setWifiPassword(e.target.value)}
                  placeholder="Clave de la red"
                  className="mt-1.5 h-10 w-full rounded-md border border-[#E4E4E7] px-3 text-sm disabled:bg-[#FAFAFA] focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="wifi-sec" className="block text-xs font-medium text-slate-700">
                  Seguridad
                </label>
                <select
                  id="wifi-sec"
                  value={wifiSecurity}
                  onChange={(e) => setWifiSecurity(e.target.value as "WPA" | "WEP" | "nopass")}
                  className="mt-1.5 h-10 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Sin contraseña (abierta)</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-600 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={wifiHidden}
                  onChange={(e) => setWifiHidden(e.target.checked)}
                  className="h-4 w-4 rounded border-[#D4D4D8]"
                />
                <span>Es una red oculta (SSID oculto)</span>
              </label>
            </div>
          )}

          {mode === "whatsapp" && (
            <div className="space-y-4">
              <div>
                <label htmlFor="wa-phone" className="block text-xs font-medium text-slate-700">
                  Número de celular de WhatsApp (Perú)
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">
                    +51
                  </span>
                  <input
                    id="wa-phone"
                    type="tel"
                    inputMode="numeric"
                    value={waPhone}
                    onChange={(e) => setWaPhone(e.target.value)}
                    placeholder="999 888 777"
                    className="h-10 w-full rounded-md border border-[#E4E4E7] pl-11 pr-3 text-sm tabular-nums focus:border-[#0A0A0A] focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Escribe los 9 dígitos de tu celular. El código +51 se agrega solo.
                </p>
              </div>
              <div>
                <label htmlFor="wa-msg" className="block text-xs font-medium text-slate-700">
                  Mensaje prellenado (opcional)
                </label>
                <textarea
                  id="wa-msg"
                  rows={3}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="Hola, me gustaría solicitar información sobre..."
                  className="mt-1.5 w-full rounded-md border border-[#E4E4E7] p-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode === "vcard" && (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="vc-first" className="block text-xs font-medium text-slate-700">
                  Nombre
                </label>
                <input
                  id="vc-first"
                  type="text"
                  value={vcFirstName}
                  onChange={(e) => setVcFirstName(e.target.value)}
                  placeholder="Mateo"
                  className="mt-1 h-10 w-full rounded-md border border-[#E4E4E7] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="vc-last" className="block text-xs font-medium text-slate-700">
                  Apellido
                </label>
                <input
                  id="vc-last"
                  type="text"
                  value={vcLastName}
                  onChange={(e) => setVcLastName(e.target.value)}
                  placeholder="Quispe"
                  className="mt-1 h-10 w-full rounded-md border border-[#E4E4E7] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="vc-org" className="block text-xs font-medium text-slate-700">
                  Empresa / Cargo
                </label>
                <input
                  id="vc-org"
                  type="text"
                  value={vcOrg}
                  onChange={(e) => setVcOrg(e.target.value)}
                  placeholder="Vesla Studio"
                  className="mt-1 h-10 w-full rounded-md border border-[#E4E4E7] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="vc-phone" className="block text-xs font-medium text-slate-700">
                  Teléfono
                </label>
                <input
                  id="vc-phone"
                  type="tel"
                  value={vcPhone}
                  onChange={(e) => setVcPhone(e.target.value)}
                  placeholder="+51 999 888 777"
                  className="mt-1 h-10 w-full rounded-md border border-[#E4E4E7] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="vc-email" className="block text-xs font-medium text-slate-700">
                  Correo electrónico
                </label>
                <input
                  id="vc-email"
                  type="email"
                  value={vcEmail}
                  onChange={(e) => setVcEmail(e.target.value)}
                  placeholder="contacto@ejemplo.com"
                  className="mt-1 h-10 w-full rounded-md border border-[#E4E4E7] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="vc-url" className="block text-xs font-medium text-slate-700">
                  Sitio web
                </label>
                <input
                  id="vc-url"
                  type="url"
                  value={vcUrl}
                  onChange={(e) => setVcUrl(e.target.value)}
                  placeholder="https://vesla.lat"
                  className="mt-1 h-10 w-full rounded-md border border-[#E4E4E7] px-3 text-sm"
                />
              </div>
            </div>
          )}

          {/* Personalización de colores y logo */}
          <div className="space-y-4 border-t border-[#EFEFEF] pt-5">
            <h2 className="text-sm font-semibold text-[#0A0A0A]">Personalización</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="qr-fg" className="block text-xs font-medium text-slate-600">
                  Color del QR
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-md border border-[#E4E4E7] p-1.5">
                  <input
                    id="qr-fg"
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <span className="font-mono text-xs uppercase text-slate-600">{fgColor}</span>
                </div>
              </div>

              <div>
                <label htmlFor="qr-bg" className="block text-xs font-medium text-slate-600">
                  Color de fondo
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-md border border-[#E4E4E7] p-1.5">
                  <input
                    id="qr-bg"
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <span className="font-mono text-xs uppercase text-slate-600">{bgColor}</span>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-600">Logo central (opcional)</span>
                {logoDataUrl ? (
                  <div className="mt-1.5 flex h-10 items-center justify-between rounded-md border border-[#E4E4E7] px-2.5">
                    <div className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logoDataUrl} alt="Logo" className="h-6 w-6 rounded object-contain" />
                      <span className="text-xs text-slate-600">Logo activo</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLogoDataUrl(null)}
                      aria-label="Quitar logo"
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="mt-1.5 flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-3 text-xs font-medium text-slate-600 hover:border-[#0A0A0A] hover:text-[#0A0A0A]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Subir imagen</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={(e) => {
                        handleLogoUpload(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vista previa y descargas */}
      <aside className="flex flex-col items-center justify-between rounded-lg border border-[#E4E4E7] bg-white p-6 lg:col-span-5">
        <div className="flex w-full flex-col items-center">
          <div className="flex items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-5">
            <canvas
              ref={canvasRef}
              width={360}
              height={360}
              className="h-64 w-64 rounded-lg sm:h-72 sm:w-72"
            />
          </div>

          {!qrPayload && (
            <p className="mt-3 text-center text-xs text-slate-500">
              Completa los campos de la izquierda para generar tu código QR en tiempo real.
            </p>
          )}

          {downloadNotice && (
            <div className="mt-4 flex items-center gap-1.5 rounded bg-[#ECFDF5] px-3 py-1 text-xs font-medium text-[#047857]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
              <span>{downloadNotice}</span>
            </div>
          )}
        </div>

        <div className="mt-6 grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!qrPayload}
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0A0A0A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Descargar PNG</span>
          </button>
          <button
            type="button"
            disabled={!qrPayload}
            onClick={() => void handleDownloadSvg()}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Descargar SVG</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
