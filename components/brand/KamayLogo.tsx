import React from "react";

export interface KamayLogoProps {
  variant?: "default" | "white" | "icon-only";
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: { icon: 28, text: "text-base" },
  md: { icon: 32, text: "text-lg" },
  lg: { icon: 40, text: "text-2xl" },
};

export function KamayLogo({
  variant = "default",
  className = "",
  size = "md",
}: KamayLogoProps) {
  const { icon, text } = sizeMap[size];
  const isWhite = variant === "white";

  const bgFill = isWhite ? "#FFFFFF" : "#0A0A0A";
  const primaryMark = isWhite ? "#0A0A0A" : "#FFFFFF";
  const accentMark = "#059669";

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      aria-label="Kamay"
    >
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        {/* Contenedor modular con bordes redondeados */}
        <rect width="36" height="36" rx="9" fill={bgFill} />
        {/* Columna izquierda de la K geométrica (grilla modular) */}
        <rect x="9.5" y="8.5" width="4.5" height="19" rx="1.5" fill={primaryMark} />
        {/* Brazo superior derecho de la K */}
        <path
          d="M16.5 17.5L23.5 9.8C24.1 9.1 25.1 9.0 25.8 9.6C26.5 10.2 26.6 11.2 26.0 11.9L19.8 18.8L16.5 17.5Z"
          fill={primaryMark}
        />
        {/* Brazo inferior derecho de la K */}
        <path
          d="M16.5 18.2L19.8 17.0L26.2 24.4C26.8 25.1 26.7 26.2 26.0 26.8C25.3 27.4 24.2 27.3 23.6 26.6L16.5 18.2Z"
          fill={primaryMark}
        />
        {/* Nodo modular esmeralda (señal de privacidad / ejecución local) */}
        <rect x="23" y="16" width="4.5" height="4.5" rx="1.5" fill={accentMark} />
      </svg>

      {variant !== "icon-only" && (
        <span
          className={`font-semibold tracking-tight leading-none ${text} ${
            isWhite ? "text-white" : "text-[#0A0A0A]"
          }`}
        >
          Kamay
        </span>
      )}
    </span>
  );
}
