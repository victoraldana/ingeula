import Link from "next/link";
import {
  CalendarClock,
  ShieldCheck,
  GitBranch,
  Layers,
  CheckCircle2,
  FileCheck2,
  ArrowRight,
  Sparkles,
  BookOpen,
} from "lucide-react";
import type { EngineeringSchool } from "@/data/schools";
import { SCHEDULE_ROMAN } from "@/lib/horarios-collisions";

interface SchoolScheduleSummary {
  activePeriodCode: string | null;
  activePeriodName: string | null;
  coursesCount: number;
  activeSemesters: number;
  sampleCourses: Array<{ name: string; prof: string; semesterNum: number }>;
}

interface SchoolSchedulePlannerSectionProps {
  school: EngineeringSchool;
  scheduleSummary: SchoolScheduleSummary;
}

export function SchoolSchedulePlannerSection({
  school,
  scheduleSummary,
}: SchoolSchedulePlannerSectionProps) {
  const plannerHref = scheduleSummary.activePeriodCode
    ? `/planificador?school=${school.slug}&period=${encodeURIComponent(
        scheduleSummary.activePeriodCode
      )}`
    : `/planificador?school=${school.slug}`;

  return (
    <section
      id="planificador-horarios"
      aria-labelledby="planner-heading"
      className="scroll-mt-28 overflow-hidden rounded-md border border-[#0039A6]/25 bg-gradient-to-br from-[#F4F7FB] via-white to-[#EBF2FF]/60 shadow-sm"
    >
      {/* Top Header Strip */}
      <div className="border-b border-[#0039A6]/15 bg-[#001A4D] px-6 py-6 text-white sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-sm bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-100">
            <CalendarClock className="h-3.5 w-3.5 text-blue-300" />
            <span>Herramienta Estudiantil · {school.code}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-400/20 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-300/35">
            <Sparkles className="h-3 w-3" />
            Activo · {scheduleSummary.activePeriodCode || "SQLite"}
          </span>
        </div>

        <h2
          id="planner-heading"
          className="mt-3 text-2xl font-extrabold tracking-tight text-white"
        >
          Planificador de Horarios — {school.name}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100/85">
          Arma tu horario preliminar de{" "}
          <strong className="font-semibold text-white">{school.code}</strong>{" "}
          con detección automática de colisiones, consulta la oferta académica del
          período y exporta tu horario en PDF.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href={plannerHref}
            className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-2.5 text-sm font-extrabold text-[#001A4D] shadow-sm transition-colors hover:bg-blue-50"
          >
            Abrir Planificador de Horarios
            <ArrowRight className="h-4 w-4 text-[#0039A6]" />
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-sm border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-blue-100 transition-colors hover:bg-white/20 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Coordinación / Secretaría · Gestionar Oferta
          </Link>
        </div>
      </div>

      {/* Live Status & Features */}
      <div className="p-6 sm:p-7">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-md border border-slate-200 bg-white p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#EBF2FF] text-[#0039A6]">
              <Layers className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#001A4D]">
              Oferta Cargada ({scheduleSummary.activePeriodCode || "Actual"})
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {scheduleSummary.coursesCount > 0 ? (
                <>
                  <strong className="text-[#0039A6]">
                    {scheduleSummary.coursesCount} asignaturas
                  </strong>{" "}
                  distribuidas en{" "}
                  <strong>{scheduleSummary.activeSemesters} semestres</strong> listas para
                  planificar.
                </>
              ) : (
                <>
                  Módulo activo. La coordinación de {school.code} puede cargar la oferta
                  del período desde el Panel Administrador.
                </>
              )}
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#001A4D]">
              Control de Colisiones
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Verificación automática de choques de horario entre materias, profesores y
              aulas tanto para estudiantes como para secretarías.
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#EBF2FF] text-[#0039A6]">
              <GitBranch className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#001A4D]">
              Exportación a PDF
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Descarga tu horario armado en formato PDF listo para consultar durante tus
              inscripciones en ULA-SIRE.
            </p>
          </div>
        </div>

        {/* Live Offered Courses Snapshot */}
        <div className="mt-6 rounded-md border border-[#0039A6]/20 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0039A6]">
                Estado en Vivo · {scheduleSummary.activePeriodName || "Base de Datos SQLite"} ({school.code})
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {scheduleSummary.coursesCount > 0
                  ? "Vista rápida de asignaturas disponibles en el planificador interactivo:"
                  : "Aún no hay materias cargadas para este período en esta escuela."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-50 px-2 py-0.5 text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3 w-3" />
                Motor anticolisiones activo
              </span>
            </div>
          </div>

          {scheduleSummary.sampleCourses.length > 0 ? (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {scheduleSummary.sampleCourses.map((c, idx) => (
                <div
                  key={`${c.name}-${idx}`}
                  className="flex items-start justify-between gap-2 rounded-sm border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#001A4D]">{c.name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      Prof. {c.prof}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-sm bg-[#EBF2FF] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0039A6]">
                    Sem. {SCHEDULE_ROMAN[c.semesterNum - 1] || c.semesterNum}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-sm border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 shrink-0 text-[#0039A6]" />
                <span>
                  El planificador está habilitado. Puedes explorar el calendario OREFI o
                  cambiar de período/escuela dentro de la herramienta.
                </span>
              </div>
              <Link
                href={plannerHref}
                className="shrink-0 font-bold text-[#0039A6] hover:underline"
              >
                Abrir herramienta →
              </Link>
            </div>
          )}

          <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:flex-row sm:items-center">
            <p>
              ¿Necesitas gestionar un caso especial de prelación o inscripción? Revisa la
              guía de trámites proyectados para OREFI.
            </p>
            <Link
              href="/tramites-orefi"
              className="inline-flex shrink-0 items-center gap-1.5 font-bold text-[#0039A6] hover:text-[#001A4D]"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              Ir a Trámites OREFI
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
