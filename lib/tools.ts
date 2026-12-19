export type ToolIconName =
  | "FileText"
  | "FileUser"
  | "MonitorSmartphone"
  | "QrCode"
  | "Image"
  | "Calculator";

export interface KamayTool {
  id: string;
  name: string;
  shortName: string;
  href: string;
  description: string;
  category: "Documentos" | "Diseño" | "Utilidades" | "Finanzas";
  icon: ToolIconName;
  keywords: string[];
  badge: string;
}

export const SITE_URL = "https://kamay.vesla.lat";
export const SITE_NAME = "Kamay";
export const SITE_TAGLINE =
  "Herramientas digitales rápidas, sin registros y 100% privadas: tus archivos nunca salen de tu navegador.";

export const KAMAY_TOOLS: KamayTool[] = [
  {
    id: "pdf",
    name: "Suite de PDF Privada",
    shortName: "Suite PDF",
    href: "/pdf",
    description: "Une, divide, convierte imágenes a PDF y firma documentos sin subir archivos.",
    category: "Documentos",
    icon: "FileText",
    keywords: ["pdf", "unir", "dividir", "extraer", "firmar", "firma", "merge", "split", "documentos"],
    badge: "Sin registro",
  },
  {
    id: "cv-ats",
    name: "Generador de CV ATS",
    shortName: "CV formato ATS",
    href: "/cv-ats",
    description: "Crea un currículum limpio de 1 columna optimizado para filtros ATS y exporta a PDF.",
    category: "Documentos",
    icon: "FileUser",
    keywords: ["cv", "curriculum", "hoja de vida", "ats", "empleo", "trabajo", "resume", "pdf"],
    badge: "Sin registro",
  },
  {
    id: "mockups",
    name: "Maquetador de Capturas",
    shortName: "Mockups",
    href: "/mockups",
    description: "Embellece capturas con fondos degradados, marcos macOS y sombras en PNG HD.",
    category: "Diseño",
    icon: "MonitorSmartphone",
    keywords: ["mockup", "captura", "screenshot", "macos", "degradado", "png", "presentacion"],
    badge: "Sin registro",
  },
  {
    id: "qr",
    name: "Generador de Códigos QR",
    shortName: "Códigos QR",
    href: "/qr",
    description: "Crea QR permanentes para URLs, WiFi, WhatsApp y vCard con logo en PNG y SVG.",
    category: "Utilidades",
    icon: "QrCode",
    keywords: ["qr", "codigo qr", "wifi", "whatsapp", "vcard", "svg", "png", "enlace"],
    badge: "Sin registro",
  },
  {
    id: "imagenes",
    name: "Suite de Imágenes",
    shortName: "Imágenes",
    href: "/imagenes",
    description: "Convierte a WebP, PNG o JPG, comprime peso y elimina metadatos EXIF al instante.",
    category: "Diseño",
    icon: "Image",
    keywords: ["imagen", "webp", "png", "jpg", "comprimir", "exif", "optimizar", "fotos"],
    badge: "Sin registro",
  },
  {
    id: "prestamos",
    name: "Simulador de Préstamos",
    shortName: "Préstamos",
    href: "/finanzas/prestamos",
    description: "Calcula cuotas en sistema Francés o Alemán con tabla de amortización y exporte CSV.",
    category: "Finanzas",
    icon: "Calculator",
    keywords: ["prestamo", "credito", "tea", "tcea", "amortizacion", "frances", "aleman", "csv", "excel"],
    badge: "Sin registro",
  },
];

export const LEGAL_LINKS = [
  { label: "Privacidad", href: "/privacidad" },
  { label: "Términos de uso", href: "/terminos" },
  { label: "Acerca de Kamay", href: "/acerca" },
  { label: "Contacto", href: "/contacto" },
];
