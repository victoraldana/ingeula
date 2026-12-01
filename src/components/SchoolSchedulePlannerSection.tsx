import Link from "next/link";
import {
  CalendarClock,
  ShieldCheck,
  GitBranch,
  Layers,
  Clock,
  CheckCircle2,
  FileCheck2,
  ArrowRight,
} from "lucide-react";
import type { EngineeringSchool } from "@/data/schools";

interface SchoolSchedulePlannerSectionProps {
  school: EngineeringSchool;
}

const WEEK_DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
const TIME_BLOCKS = ["07:00 - 09:00", "09:00 - 11:00", "14:00 - 16:00"];

export function SchoolSchedulePlannerSection({
  school,
}: SchoolSchedulePlannerSectionProps) {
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
          <span className="inline-flex items-center gap-1.5 rounded-sm bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200 ring-1 ring-amber-300/30">
            <Clock className="h-3 w-3" />
            Próximamente · Sección reservada
          </span>
        </div>

        <h2
          id="planner-heading"
          className="mt-3 text-2xl font-extrabold tracking-tight text-white"
        >
          Planificador de Horarios — {school.name}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100/85">
          Espacio reservado para que, cuando se publique la oferta de materias de{" "}
          <strong className="font-semibold text-white">{school.code}</strong> con sus
          horarios, puedas armar tu horario preliminar antes de inscribirte.
        </p>
      </div>

      {/* Planned Features Grid */}
      <div className="p-6 sm:p-7">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-md border border-slate-200 bg-white p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#EBF2FF] text-[#0039A6]">
              <Layers className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#001A4D]">
              Oferta de Materias {school.code}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Selección de asignaturas y secciones ofertadas para el período académico con
              sus bloques horarios oficiales.
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#EBF2FF] text-[#0039A6]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#001A4D]">
              Control de Colisiones
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Verificación automática de que no existan choques de horario entre clases,
              prácticas y laboratorios al armar tu borrador.
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-white p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#EBF2FF] text-[#0039A6]">
              <GitBranch className="h-4 w-4" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-[#001A4D]">
              Sistema de Prelaciones
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Validación contra el pensum de {school.shortName} para confirmar si cumples
              con las prelaciones requeridas para cursar cada materia.
            </p>
          </div>
        </div>

        {/* Non-interactive Blueprint Preview */}
        <div className="mt-6 rounded-md border border-dashed border-[#0039A6]/30 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0039A6]">
                Estructura Planificada · Horario Preliminar ({school.code})
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Módulo en fase de diseño — aún no activo para selección de materias.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-50 px-2 py-0.5 text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3 w-3" />0 colisiones
              </span>
              <span className="inline-flex items-center gap-1 rounded-sm bg-[#EBF2FF] px-2 py-0.5 text-[#0039A6] ring-1 ring-[#0039A6]/15">
                <GitBranch className="h-3 w-3" />
                Prelaciones OK
              </span>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <div className="min-w-[540px]">
              <div className="grid grid-cols-6 gap-1.5 text-center text-[11px] font-bold text-slate-500">
                <div className="rounded bg-slate-50 py-1.5">Bloque</div>
                {WEEK_DAYS.map((day) => (
                  <div key={day} className="rounded bg-slate-50 py-1.5 text-[#001A4D]">
                    {day}
                  </div>
                ))}
              </div>
              <div className="mt-1.5 space-y-1.5">
                {TIME_BLOCKS.map((block, rowIdx) => (
                  <div
                    key={block}
                    className="grid grid-cols-6 gap-1.5 text-[11px]"
                  >
                    <div className="flex items-center justify-center rounded border border-slate-100 bg-slate-50/70 px-1 py-2.5 font-semibold text-slate-500">
                      {block}
                    </div>
                    {WEEK_DAYS.map((day, colIdx) => {
                      const showSampleSlot =
                        (rowIdx === 0 && (colIdx === 0 || colIdx === 2)) ||
                        (rowIdx === 1 && (colIdx === 1 || colIdx === 3)) ||
                        (rowIdx === 2 && colIdx === 4);

                      return (
                        <div
                          key={`${block}-${day}`}
                          className={`flex items-center justify-center rounded border px-2 py-2.5 text-center ${
                            showSampleSlot
                              ? "border-[#0039A6]/25 bg-[#EBF2FF]/70 font-semibold text-[#0039A6]"
                              : "border-dashed border-slate-200 bg-slate-50/30 text-slate-300"
                          }`}
                        >
                          {showSampleSlot ? "Materia (Próx.)" : "—"}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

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
