import Link from "next/link";
import {
  CheckCircle2,
  FileCheck2,
  Clock,
  ArrowRight,
  Building2,
} from "lucide-react";
import { OREFI_ROADMAP_STEPS, OREFI_PROCEDURES } from "@/data/orefi";

export function OrefiProceduresSection() {
  return (
    <section id="tramites-orefi" className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0039A6]">
              <FileCheck2 className="h-4 w-4" />
              Trámites Estudiantiles · OREFI 24/7
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#001A4D] sm:text-4xl">
              Digitalizando las solicitudes presenciales de la OREFI.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              IngeULA proyecta trasladar a un canal digital las solicitudes que hoy
              requieren ir presencialmente a la Oficina de Registros Estudiantiles de
              Ingeniería (OREFI), para ofrecer una ventanilla de orientación y recepción
              disponible las 24 horas, los 7 días de la semana.
            </p>

            <div className="mt-7 rounded-md border border-[#0039A6]/15 bg-[#F4F7FB] p-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0039A6]">
                <Clock className="h-4 w-4" />
                <span>Estado actual: En proyección</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                Mientras se habilita el envío de solicitudes en línea, estamos
                estructurando el catálogo de trámites OREFI y sus requisitos habituales
                para que el estudiante tenga toda la información clara desde casa.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {OREFI_PROCEDURES.slice(0, 4).map((proc) => (
                  <span
                    key={proc.id}
                    className="rounded-sm bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200"
                  >
                    {proc.title.split(" ")[0]} {proc.title.split(" ")[1]}
                  </span>
                ))}
                <span className="rounded-sm bg-[#EBF2FF] px-2.5 py-1 text-[11px] font-bold text-[#0039A6]">
                  +{OREFI_PROCEDURES.length - 4} más
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/tramites-orefi"
                className="inline-flex items-center gap-2 rounded-sm bg-[#0039A6] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#002B7F]"
              >
                Ver catálogo de trámites OREFI
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right 3-Stage Digitalization Roadmap */}
          <div className="space-y-6 lg:col-span-7">
            {OREFI_ROADMAP_STEPS.map((stage) => (
              <div
                key={stage.step}
                className="group rounded-md border border-slate-200 bg-white p-7 transition-all duration-200 hover:border-[#0039A6]/40 hover:shadow-lg sm:p-8"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-[#EBF2FF] text-base font-extrabold text-[#0039A6] transition-colors group-hover:bg-[#0039A6] group-hover:text-white">
                    {stage.step}
                  </span>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold tracking-tight text-[#001A4D]">
                      {stage.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {stage.description}
                    </p>
                    <ul className="mt-5 grid gap-2.5 sm:grid-cols-1">
                      {stage.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm font-medium text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0039A6]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p>
                <strong>Nota de transparencia:</strong> IngeULA es una plataforma de
                apoyo estudiantil y no sustituye las decisiones ni los sistemas oficiales
                de la OREFI o la Universidad de Los Andes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
