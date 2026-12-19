import { ImageResponse } from "next/og";

export const alt = "Kamay — Herramientas digitales gratuitas y 100% privadas en Perú";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F5F4F0",
          padding: "72px 80px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderTop: "10px solid #0A0A0A",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "14px",
              backgroundColor: "#0A0A0A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: "38px",
              fontWeight: 700,
            }}
          >
            K
          </div>
          <div
            style={{
              fontSize: "40px",
              fontWeight: 700,
              color: "#0A0A0A",
              letterSpacing: "-0.02em",
            }}
          >
            Kamay
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "56px",
              fontWeight: 700,
              color: "#0A0A0A",
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            Utilidades de escritorio, directo en tu navegador.
          </div>
          <div
            style={{
              fontSize: "27px",
              color: "#475569",
              lineHeight: 1.4,
            }}
          >
            PDF, CV ATS, Préstamos en Soles (TEA), Códigos QR, Imágenes y Mockups. Sin registros y 100% privado.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #E4E4E7",
            paddingTop: "28px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "9999px",
                backgroundColor: "#059669",
              }}
            />
            <span style={{ fontSize: "24px", color: "#0A0A0A", fontWeight: 600 }}>
              LOCAL · 0 KB SUBIDOS
            </span>
          </div>
          <span style={{ fontSize: "24px", color: "#0A0A0A", fontWeight: 600 }}>
            kamay.vesla.lat
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
