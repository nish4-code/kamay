import React from "react";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/lib/tools";

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolGuideSectionProps {
  toolName: string;
  toolUrlPath: string;
  applicationCategory?: string;
  summary: string;
  steps: string[];
  privacyNote: string;
  faqs: ToolFaqItem[];
}

export function ToolGuideSection({
  toolName,
  toolUrlPath,
  applicationCategory = "UtilitiesApplication",
  summary,
  steps,
  privacyNote,
  faqs,
}: ToolGuideSectionProps) {
  const fullUrl = `${SITE_URL}${toolUrlPath}`;

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${toolName} — ${SITE_NAME}`,
    url: fullUrl,
    inLanguage: "es-PE",
    applicationCategory,
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript. Runs 100% client-side.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "PEN",
    },
    description: summary,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section className="no-print mt-12 border-t border-[#E4E4E7] pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Guía y pasos */}
        <div className="space-y-6 lg:col-span-7">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#0A0A0A]">
              ¿Para qué sirve {toolName}?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{summary}</p>
          </div>

          <div>
            <h3 className="text-base font-semibold text-[#0A0A0A]">Cómo usarla paso a paso</h3>
            <ol className="mt-3 space-y-2.5">
              {steps.map((step, index) => (
                <li key={index} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0A0A0A]" />
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Privacidad */}
        <div className="lg:col-span-5">
          <div className="rounded-md border border-[#059669]/30 bg-white p-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F4F0] text-[#059669]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-semibold text-[#0A0A0A]">
                Por qué es seguro hacerlo en tu navegador
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{privacyNote}</p>
          </div>
        </div>
      </div>

      {/* Preguntas frecuentes */}
      <div className="mt-10">
        <h3 className="text-lg font-semibold tracking-tight text-[#0A0A0A]">
          Preguntas frecuentes
        </h3>
        <div className="mt-4 divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-white">
          {faqs.map((faq, index) => (
            <details key={index} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-[#0A0A0A]">
                <span>{faq.question}</span>
                <span className="text-slate-400 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
