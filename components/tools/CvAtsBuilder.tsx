"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Printer, RotateCcw, Check, Sparkles } from "lucide-react";

interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string;
}

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
}

interface CvData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string;
}

const STORAGE_KEY = "kamay-cv-ats-v1";

const EXAMPLE_CV: CvData = {
  fullName: "Camila Mendoza Torres",
  headline: "Ingeniera de Software Full Stack",
  email: "camila.mendoza@ejemplo.com",
  phone: "+51 999 888 777",
  location: "Lima, Perú",
  website: "linkedin.com/in/camilamendoza",
  summary:
    "Desarrolladora Full Stack con 5 años de experiencia construyendo aplicaciones web de alto rendimiento en TypeScript, React y Node.js. Enfocada en arquitectura limpia, optimización de tiempos de carga y entrega continua orientada a resultados de negocio.",
  experience: [
    {
      id: "exp-1",
      role: "Senior Frontend Engineer",
      company: "Andina Tech",
      location: "Lima (Remoto)",
      period: "Mar 2023 – Actualidad",
      highlights:
        "Reduje el tiempo de carga inicial en 42% migrando la plataforma principal a Next.js App Router.\nLideré el diseño del sistema de componentes interno utilizado por 4 equipos de producto.\nImplementé pruebas automatizadas que disminuyeron regresiones en producción en 60%.",
    },
    {
      id: "exp-2",
      role: "Desarrolladora Web Full Stack",
      company: "Soluciones Digitales Sur",
      location: "Lima",
      period: "Ene 2021 – Feb 2023",
      highlights:
        "Desarrollé APIs REST en Node.js y PostgreSQL procesando más de 150,000 solicitudes diarias.\nAutomaticé reportes financieros para clientes corporativos reduciendo 8 horas semanales de trabajo manual.",
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "Bachiller en Ingeniería de Sistemas",
      institution: "Universidad Nacional de Ingeniería (UNI)",
      period: "2016 – 2020",
    },
  ],
  skills:
    "TypeScript, React, Next.js, Node.js, PostgreSQL, Tailwind CSS, Docker, Git, CI/CD, Pruebas automatizadas, Arquitectura REST",
};

const EMPTY_CV: CvData = {
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  website: "",
  summary: "",
  experience: [
    {
      id: "exp-empty",
      role: "",
      company: "",
      location: "",
      period: "",
      highlights: "",
    },
  ],
  education: [
    {
      id: "edu-empty",
      degree: "",
      institution: "",
      period: "",
    },
  ],
  skills: "",
};

export function CvAtsBuilder() {
  const [cv, setCv] = useState<CvData>(EXAMPLE_CV);
  const [hydrated, setHydrated] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CvData;
        if (parsed && typeof parsed.fullName === "string") {
          setCv(parsed);
        }
      }
    } catch {
      // Ignorar datos corruptos en localStorage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
      setSavedNotice(true);
      const timer = setTimeout(() => setSavedNotice(false), 1400);
      return () => clearTimeout(timer);
    } catch {
      // Almacenamiento lleno o restringido
    }
  }, [cv, hydrated]);

  function updateField<K extends keyof CvData>(key: K, value: CvData[K]) {
    setCv((prev) => ({ ...prev, [key]: value }));
  }

  function addExperience() {
    setCv((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: `exp-${Date.now()}`,
          role: "",
          company: "",
          location: "",
          period: "",
          highlights: "",
        },
      ],
    }));
  }

  function updateExperience(id: string, field: keyof ExperienceItem, value: string) {
    setCv((prev) => ({
      ...prev,
      experience: prev.experience.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  }

  function removeExperience(id: string) {
    setCv((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  }

  function addEducation() {
    setCv((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          degree: "",
          institution: "",
          period: "",
        },
      ],
    }));
  }

  function updateEducation(id: string, field: keyof EducationItem, value: string) {
    setCv((prev) => ({
      ...prev,
      education: prev.education.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  }

  function removeEducation(id: string) {
    setCv((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  }

  const skillList = cv.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const contactItems = [cv.email, cv.phone, cv.location, cv.website].filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Barra de acciones superior */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E4E7] bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Check className={`h-4 w-4 ${savedNotice ? "text-[#059669]" : "text-slate-400"}`} />
          <span>
            {savedNotice ? "Cambios guardados en tu navegador" : "Autoguardado local activo"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCv(EXAMPLE_CV)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-[#FAFAFA]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#0A0A0A]" />
            <span>Cargar ejemplo</span>
          </button>
          <button
            type="button"
            onClick={() => setCv(EMPTY_CV)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-[#FAFAFA]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Limpiar todo</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-md bg-[#0A0A0A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-black sm:text-sm"
          >
            <Printer className="h-4 w-4" />
            <span>Descargar PDF</span>
          </button>
        </div>
      </div>

      {/* Layout de 2 columnas: Formulario izquierda + Vista previa A4 derecha */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Formulario */}
        <div className="no-print space-y-6 rounded-lg border border-[#E4E4E7] bg-white p-5 lg:col-span-5">
          {/* Datos personales */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#0A0A0A]">Datos personales</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="cv-name" className="block text-xs font-medium text-slate-600">
                  Nombre completo
                </label>
                <input
                  id="cv-name"
                  type="text"
                  value={cv.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  placeholder="Ej. Camila Mendoza Torres"
                  className="mt-1 h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cv-headline" className="block text-xs font-medium text-slate-600">
                  Título profesional
                </label>
                <input
                  id="cv-headline"
                  type="text"
                  value={cv.headline}
                  onChange={(e) => updateField("headline", e.target.value)}
                  placeholder="Ej. Ingeniera de Software Full Stack"
                  className="mt-1 h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cv-email" className="block text-xs font-medium text-slate-600">
                  Correo electrónico
                </label>
                <input
                  id="cv-email"
                  type="email"
                  value={cv.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="nombre@correo.com"
                  className="mt-1 h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cv-phone" className="block text-xs font-medium text-slate-600">
                  Teléfono
                </label>
                <input
                  id="cv-phone"
                  type="text"
                  value={cv.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="+51 999 888 777"
                  className="mt-1 h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cv-location" className="block text-xs font-medium text-slate-600">
                  Ubicación
                </label>
                <input
                  id="cv-location"
                  type="text"
                  value={cv.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="Lima, Perú"
                  className="mt-1 h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cv-web" className="block text-xs font-medium text-slate-600">
                  LinkedIn o Portafolio
                </label>
                <input
                  id="cv-web"
                  type="text"
                  value={cv.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  placeholder="linkedin.com/in/usuario"
                  className="mt-1 h-10 w-full rounded-lg border border-[#E4E4E7] px-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
                />
              </div>
            </div>
          </fieldset>

          {/* Resumen */}
          <div className="border-t border-[#EFEFEF] pt-5">
            <label htmlFor="cv-summary" className="block text-sm font-semibold text-[#0A0A0A]">
              Resumen profesional
            </label>
            <textarea
              id="cv-summary"
              rows={3}
              value={cv.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              placeholder="Resume en 2 o 3 líneas tu experiencia, especialidad y resultados clave..."
              className="mt-2 w-full rounded-lg border border-[#E4E4E7] p-3 text-sm leading-relaxed focus:border-[#0A0A0A] focus:outline-none"
            />
          </div>

          {/* Experiencia */}
          <div className="space-y-3 border-t border-[#EFEFEF] pt-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#0A0A0A]">Experiencia laboral</span>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1 rounded-lg bg-[#F5F4F0] px-2.5 py-1.5 text-xs font-medium text-[#0A0A0A] hover:bg-[#E4E4E7]"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar puesto
              </button>
            </div>

            {cv.experience.map((exp, index) => (
              <div
                key={exp.id}
                className="space-y-2.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Puesto {index + 1}</span>
                  {cv.experience.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      aria-label="Eliminar experiencia"
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={exp.role}
                  onChange={(e) => updateExperience(exp.id, "role", e.target.value)}
                  placeholder="Cargo (ej. Product Manager)"
                  className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                    placeholder="Empresa"
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) => updateExperience(exp.id, "period", e.target.value)}
                    placeholder="Ene 2022 – Actualidad"
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={exp.location}
                  onChange={(e) => updateExperience(exp.id, "location", e.target.value)}
                  placeholder="Ubicación (opcional, ej. Remoto)"
                  className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm"
                />
                <textarea
                  rows={3}
                  value={exp.highlights}
                  onChange={(e) => updateExperience(exp.id, "highlights", e.target.value)}
                  placeholder="Escribe un logro medible por cada línea..."
                  className="w-full rounded-lg border border-[#E4E4E7] bg-white p-2.5 text-xs leading-relaxed"
                />
              </div>
            ))}
          </div>

          {/* Educación */}
          <div className="space-y-3 border-t border-[#EFEFEF] pt-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#0A0A0A]">Educación</span>
              <button
                type="button"
                onClick={addEducation}
                className="inline-flex items-center gap-1 rounded-lg bg-[#F5F4F0] px-2.5 py-1.5 text-xs font-medium text-[#0A0A0A] hover:bg-[#E4E4E7]"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar estudio
              </button>
            </div>

            {cv.education.map((edu) => (
              <div
                key={edu.id}
                className="space-y-2 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                    placeholder="Grado o título"
                    className="h-9 flex-1 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm"
                  />
                  {cv.education.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEducation(edu.id)}
                      aria-label="Eliminar estudio"
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) => updateEducation(edu.id, "institution", e.target.value)}
                    placeholder="Universidad o instituto"
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={edu.period}
                    onChange={(e) => updateEducation(edu.id, "period", e.target.value)}
                    placeholder="2018 – 2022"
                    className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Habilidades */}
          <div className="border-t border-[#EFEFEF] pt-5">
            <label htmlFor="cv-skills" className="block text-sm font-semibold text-[#0A0A0A]">
              Habilidades (separadas por comas)
            </label>
            <textarea
              id="cv-skills"
              rows={2}
              value={cv.skills}
              onChange={(e) => updateField("skills", e.target.value)}
              placeholder="Ej. Excel avanzado, SQL, Gestión de proyectos, Inglés B2"
              className="mt-2 w-full rounded-lg border border-[#E4E4E7] p-3 text-sm focus:border-[#0A0A0A] focus:outline-none"
            />
          </div>
        </div>

        {/* Vista previa hoja A4 optimizada ATS */}
        <div className="lg:col-span-7">
          <p className="no-print mb-2 font-mono text-[11px] text-slate-500">Vista previa · hoja A4 (210 × 297 mm)</p>
          <div className="print-only-sheet rounded-lg border border-[#E4E4E7] bg-white p-7 sm:p-10">
            {/* Encabezado CV */}
            <header className="border-b border-[#D4D4D8] pb-4">
              <h2 className="text-2xl font-bold tracking-tight text-[#0A0A0A]">
                {cv.fullName || "Tu Nombre Completo"}
              </h2>
              {cv.headline && (
                <p className="mt-1 text-sm font-medium text-slate-700">{cv.headline}</p>
              )}
              {contactItems.length > 0 && (
                <p className="mt-2 text-xs text-slate-600">{contactItems.join("  |  ")}</p>
              )}
            </header>

            {/* Resumen */}
            {cv.summary.trim() && (
              <section className="avoid-break mt-5">
                <h3 className="border-b border-[#E4E4E7] pb-1 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase">
                  Resumen profesional
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-800">{cv.summary}</p>
              </section>
            )}

            {/* Experiencia */}
            {cv.experience.some((e) => e.role || e.company || e.highlights) && (
              <section className="mt-5">
                <h3 className="border-b border-[#E4E4E7] pb-1 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase">
                  Experiencia laboral
                </h3>
                <div className="mt-3 space-y-4">
                  {cv.experience
                    .filter((e) => e.role || e.company || e.highlights)
                    .map((exp) => {
                      const bullets = exp.highlights
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean);
                      return (
                        <article key={exp.id} className="avoid-break">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="text-sm font-semibold text-[#0A0A0A]">
                              {exp.role || "Cargo"}
                              {exp.company ? ` — ${exp.company}` : ""}
                            </h4>
                            <span className="text-xs text-slate-600">{exp.period}</span>
                          </div>
                          {exp.location && (
                            <p className="text-xs text-slate-500">{exp.location}</p>
                          )}
                          {bullets.length > 0 && (
                            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-slate-800">
                              {bullets.map((line, idx) => (
                                <li key={idx}>{line}</li>
                              ))}
                            </ul>
                          )}
                        </article>
                      );
                    })}
                </div>
              </section>
            )}

            {/* Educación */}
            {cv.education.some((e) => e.degree || e.institution) && (
              <section className="avoid-break mt-5">
                <h3 className="border-b border-[#E4E4E7] pb-1 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase">
                  Educación
                </h3>
                <div className="mt-2.5 space-y-2.5">
                  {cv.education
                    .filter((e) => e.degree || e.institution)
                    .map((edu) => (
                      <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#0A0A0A]">{edu.degree}</p>
                          <p className="text-xs text-slate-600">{edu.institution}</p>
                        </div>
                        <span className="text-xs text-slate-600">{edu.period}</span>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {/* Habilidades */}
            {skillList.length > 0 && (
              <section className="avoid-break mt-5">
                <h3 className="border-b border-[#E4E4E7] pb-1 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase">
                  Habilidades
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-800">
                  {skillList.join(", ")}
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
