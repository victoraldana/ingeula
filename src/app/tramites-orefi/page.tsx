import type { Metadata } from "next";
import Link from "next/link";
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  CalendarClock,
  ClipboardList,
} from "lucide-react";
import { OREFI_PROCEDURES, OREFI_ROADMAP_STEPS } from "@/data/orefi";
import { ENGINEERING_SCHOOLS } from "@/data/schools";

export const metadata: Metadata = {
  title: "Trámites Estudiantiles y OREFI 24/7",
  description:
    "Hoja de ruta y catálogo proyectado para digitalizar las solicitudes y trámites presenciales de la OREFI en una ventanilla estudiantil abierta 24/7.",
};

export default function TramitesOrefiPage() {
  return (
    <div className="bg-[#F4F7FB]">
      {/* Page Hero */}
      <section className="bg-[#001A4D] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-sm bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
              <FileCheck2 className="h-4 w-4" />
              Oficina Estudiantil 24/7 · En Proyección
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-amber-400/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-200 ring-1 ring-amber-300/30">
              <Clock className="h-3.5 w-3.5" />
              Fase de diseño y estructuración
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            Trámites Estudiantiles y Digitalización OREFI 24/7
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-blue-100/85">
            IngeULA proyecta digitalizar las solicitudes que actualmente se realizan de
            forma presencial en la Oficina de Registros Estudiantiles de la Facultad de
            Ingeniería (OREFI), para ofrecer guías claras, recepción de solicitudes en
            línea y seguimiento las 24 horas.
          </p>

          <div className="mt-7 flex items-start gap-3 rounded-md border border-white/15 bg-white/10 p-4 text-sm text-blue-100 max-w-3xl">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <p>
              <strong className="font-semibold text-white">Aviso de transparencia:</strong>{" "}
              IngeULA no es el portal institucional oficial de la Facultad de Ingeniería ni
              sustituye los sistemas formales de la OREFI. Los trámites listados aquí
              corresponden a la hoja de ruta proyectada de digitalización estudiantil.
            </p>
          </div>
        </div>
      </section>

      {/* How the 24/7 Digital Office Will Work */}
      <section className="border-b border-slate-200 bg-white py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#0039A6]">
              Visión del Proceso
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#001A4D] sm:text-3xl">
              ¿Cómo funcionará la oficina digital 24/7?
            </h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {OREFI_ROADMAP_STEPS.map((step) => (
              <div
                key={step.step}
                className="rounded-md border border-slate-200 bg-[#F8FAFC] p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-[#0039A6] text-sm font-extrabold text-white">
                  {step.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#001A4D]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
                <ul className="mt-4 space-y-2 border-t border-slate-200/80 pt-4">
                  {step.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs font-medium text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0039A6]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Procedures Catalog */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0039A6]">
              <ClipboardList className="h-4 w-4" />
              Catálogo Proyectado
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#001A4D] sm:text-3xl">
              Trámites OREFI contemplados para digitalización
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Cada ficha resume cómo se tramita habitualmente de forma presencial, el
              flujo digital proyectado 24/7 y los recaudos orientativos más frecuentes.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {OREFI_PROCEDURES.map((proc) => (
            <article
              key={proc.id}
              id={proc.id}
              className="scroll-mt-28 flex flex-col justify-between rounded-md border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-[#0039A6]/35 hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-sm bg-[#EBF2FF] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0039A6]">
                    {proc.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-sm bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
                    <Clock className="h-3 w-3" />
                    {proc.status}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-bold text-[#001A4D]">
                  {proc.title}
                </h3>

                <div className="mt-4 space-y-3 text-sm">
                  <div className="rounded-sm bg-slate-50 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Proceso presencial actual (OREFI)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {proc.currentProcess}
                    </p>
                  </div>

                  <div className="rounded-sm border border-[#0039A6]/15 bg-[#F4F7FB] p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0039A6]">
                      Flujo digital proyectado 24/7
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {proc.projectedDigitalFlow}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Recaudos habituales de referencia
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {proc.typicalRequirements.map((req) => (
                      <li
                        key={req}
                        className="flex items-start gap-2 text-xs text-slate-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0039A6]" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                <span className="font-medium text-slate-500">
                  Solicitud digital próximamente habilitada
                </span>
                <span className="rounded-sm bg-slate-100 px-2.5 py-1 font-bold text-slate-500">
                  En preparación
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Cross-link to School Schedule Planners */}
        <div className="mt-14 rounded-md bg-[#001A4D] p-7 text-white sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-300">
                <CalendarClock className="h-4 w-4" />
                Otra herramienta estudiantil en preparación
              </span>
              <h3 className="mt-2 text-2xl font-extrabold tracking-tight">
                Planificador de Horarios y Prelaciones por Escuela
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-blue-100/85">
                Accede a la sección reservada en tu escuela para conocer cómo funcionará
                el armado de horarios preliminares sin colisiones y con validación de
                prelaciones.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ENGINEERING_SCHOOLS.map((school) => (
                <Link
                  key={school.slug}
                  href={`/escuelas/${school.slug}#planificador-horarios`}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#001A4D]"
                >
                  {school.code}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
