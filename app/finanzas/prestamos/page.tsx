import React from "react";
import type { Metadata } from "next";
import { ToolPageHeader } from "@/components/layout/ToolPageHeader";
import { LoanSimulator } from "@/components/tools/LoanSimulator";
import { AdBanner } from "@/components/AdBanner";
import { ToolGuideSection } from "@/components/ToolGuideSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Simulador de préstamos y cuotas en soles (TEA) Perú",
  description:
    "Calcula tu cuota mensual en soles con TEA, TEM y TCEA referencial en Perú. Compara cuota fija y decreciente y exporta el cronograma de pagos a Excel.",
  path: "/finanzas/prestamos",
});

export default function PrestamosPage() {
  return (
    <div className="pb-20">
      <ToolPageHeader
        breadcrumbLabel="Simulador de Préstamos"
        title="Simulador de Préstamos en Soles"
        description="Calcula tu cuota mensual con la TEA de tu entidad, compara cuota fija (Sistema Francés) y cuota decreciente (Sistema Alemán) y descarga el cronograma de pagos en CSV para Excel."
      />

      <div className="mx-auto max-w-[1680px] px-4 pt-6 sm:px-6 lg:px-8">
        <LoanSimulator />

        <AdBanner />

        <ToolGuideSection
          toolName="Simulador de Préstamos"
          toolUrlPath="/finanzas/prestamos"
          applicationCategory="UtilitiesApplication"
          summary="Calcula cuánto pagarás cada mes y cuántos intereses representa tu préstamo en soles. La TEA que te informa tu banco o caja se convierte a TEM con la fórmula exacta TEM = (1 + TEA)^(1/12) − 1, y con ella se arma el cronograma completo. Por ejemplo: un préstamo personal de S/ 10,000 a 24 meses con TEA de 22%."
          steps={[
            "Ingresa el monto en soles, la TEA que te ofrece tu entidad y el plazo en meses (o elige uno de los ejemplos).",
            "Elige entre cuota fija (Sistema Francés) y cuota decreciente (Sistema Alemán) para comparar el total de intereses.",
            "Si quieres una TCEA referencial, agrega el monto mensual de seguros y comisiones que te informaron.",
            "Revisa el cronograma mes a mes o expórtalo en CSV para abrirlo en Excel.",
          ]}
          privacyNote="Los cálculos se hacen en tu navegador. No pedimos DNI, correo ni datos personales, y los montos que ingresas no se envían a ningún servidor. Es una simulación referencial: no incluye seguro de desgravamen ni comisiones propias de cada banco o caja (BCP, Interbank, BBVA, Scotiabank, cajas municipales)."
          faqs={[
            {
              question: "¿Qué diferencia hay entre cuota fija y cuota decreciente?",
              answer:
                "En la cuota fija (Sistema Francés) pagas el mismo monto cada mes: al inicio la cuota tiene más interés y menos capital. En la cuota decreciente (Sistema Alemán) amortizas el mismo capital cada mes, así que la primera cuota es la más alta y luego baja; en total pagas menos intereses.",
            },
            {
              question: "¿Cómo se convierte la TEA a TEM?",
              answer:
                "Con la fórmula TEM = (1 + TEA)^(1/12) − 1. No se divide la TEA entre 12, porque la tasa efectiva se capitaliza. Por ejemplo, una TEA de 22% equivale a una TEM de 1.67% aproximadamente.",
            },
            {
              question: "¿Qué es la TCEA y por qué puede ser mayor que la TEA?",
              answer:
                "La TCEA (Tasa de Costo Efectivo Anual) incluye, además del interés, seguros, comisiones y portes. Por eso suele ser mayor que la TEA. Aquí la calculamos de forma referencial con los costos mensuales que tú ingreses; la TCEA oficial figura en la hoja resumen de tu entidad.",
            },
            {
              question: "¿Por qué mi cuota real es distinta a la del simulador?",
              answer:
                "Porque este simulador no incluye el seguro de desgravamen, el seguro del bien ni las comisiones propias de cada banco o caja, y las fechas de pago reales pueden variar por días del mes. Úsalo para comparar escenarios y confirma la cuota final con tu entidad.",
            },
            {
              question: "¿El archivo CSV se abre bien en Excel?",
              answer:
                "Sí. El archivo usa codificación UTF-8 con BOM, así que Excel y Google Sheets reconocen las tildes y las columnas. Los montos se exportan con punto decimal, por ejemplo 1500.00.",
            },
          ]}
        />
      </div>
    </div>
  );
}
