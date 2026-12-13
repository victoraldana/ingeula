"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  AcademicPeriodOut,
  ScheduleSchoolOut,
} from "@/lib/horarios-db";

interface PlanificadorWorkspaceClientProps {
  schools: ScheduleSchoolOut[];
  periods: AcademicPeriodOut[];
  initialSchoolId: string;
  initialPeriodCode: string;
}

function formatDateVE(iso: string): string {
  if (!iso) return "—";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function PlanificadorWorkspaceClient({
  schools,
  periods,
  initialSchoolId,
  initialPeriodCode,
}: PlanificadorWorkspaceClientProps) {
  const [schoolId, setSchoolId] = useState(initialSchoolId);
  const [periodCode, setPeriodCode] = useState(initialPeriodCode);
  const [showCalendar, setShowCalendar] = useState(false);

  const selectedPeriod =
    periods.find((p) => p.code === periodCode) || periods[0] || null;
  const selectedSchool =
    schools.find((s) => s.id === schoolId) || schools[0] || null;

  const iframeSrc = `/servicios/horarios/index.html?school=${encodeURIComponent(
    schoolId
  )}&period=${encodeURIComponent(periodCode)}`;

  return (
    <div className="flex flex-col bg-[#F4F7FB]">
      {/* Top Contextual Header */}
      <div className="border-b border-slate-200 bg-[#001A4D] text-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-400/30">
                  <Sparkles className="h-3 w-3" />
                  Activo · 7 Escuelas FI-ULA
                </span>
                {selectedPeriod && (
                  <span className="rounded-sm bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-blue-200">
                    {selectedPeriod.name}
                  </span>
                )}
              </div>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Planificador de Horarios — Facultad de Ingeniería ULA
              </h1>
              <p className="mt-1 text-xs text-blue-100/80 sm:text-sm">
                Arma tu horario preliminar sin colisiones, consulta la oferta cargada por
                cada escuela y descarga tu horario en PDF.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedPeriod && selectedPeriod.milestones.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCalendar((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  <CalendarDays className="h-3.5 w-3.5 text-blue-200" />
                  Calendario OREFI ({selectedPeriod.code})
                  {showCalendar ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              )}

              <a
                href={iframeSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20"
              >
                Pantalla completa
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-sm bg-white px-3.5 py-2 text-xs font-extrabold text-[#001A4D] transition-colors hover:bg-blue-50"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#0039A6]" />
                Gestionar Oferta (Admin)
              </Link>
            </div>
          </div>

          {/* School & Period Quick Selector Strip */}
          <div className="mt-4 flex flex-col justify-between gap-3 border-t border-white/15 pt-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {schools.map((sc) => {
                const active = sc.id === schoolId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSchoolId(sc.id)}
                    className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "bg-white text-[#001A4D] shadow-sm"
                        : "bg-white/10 text-blue-100 hover:bg-white/20 hover:text-white"
                    }`}
                  >
                    <span>{sc.shortName}</span>
                    {typeof sc.coursesCount === "number" && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          active
                            ? "bg-[#EBF2FF] text-[#0039A6]"
                            : "bg-black/20 text-blue-200"
                        }`}
                      >
                        {sc.coursesCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-blue-300" />
              <select
                value={periodCode}
                onChange={(e) => setPeriodCode(e.target.value)}
                aria-label="Seleccionar período lectivo"
                className="rounded-sm border border-white/25 bg-[#00143D] px-3 py-1.5 text-xs font-bold text-white focus:border-blue-300 focus:outline-none"
              >
                {periods.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} · {p.status === "active" ? "Vigente" : p.status === "planning" ? "Planificación" : "Cerrado"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible OREFI Academic Calendar Milestones */}
      {showCalendar && selectedPeriod && (
        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#001A4D]">
                  Programación Académica OREFI — {selectedPeriod.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Actividades docentes: {formatDateVE(selectedPeriod.classesStart)} al{" "}
                  {formatDateVE(selectedPeriod.classesEnd)} · Planificación:{" "}
                  {formatDateVE(selectedPeriod.planningStart)} al{" "}
                  {formatDateVE(selectedPeriod.planningEnd)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCalendar(false)}
                className="text-xs font-bold text-[#0039A6] hover:underline"
              >
                Ocultar calendario
              </button>
            </div>
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
              {selectedPeriod.milestones.map((m, idx) => (
                <div
                  key={`${selectedPeriod.code}-${idx}`}
                  className={`rounded-sm border p-3 text-xs ${
                    m.highlight
                      ? "border-[#0039A6]/30 bg-[#EBF2FF]/60"
                      : "border-slate-200 bg-slate-50/60"
                  }`}
                >
                  <div className="font-mono text-[11px] font-bold text-[#0039A6]">
                    {formatDateVE(m.start)}
                    {m.end && m.end !== m.start ? ` → ${formatDateVE(m.end)}` : ""}
                  </div>
                  <p className="mt-1 font-medium text-slate-800">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Embedded Interactive Schedule Planner Workspace */}
      <div className="w-full">
        <iframe
          key={iframeSrc}
          src={iframeSrc}
          title={`Planificador de Horarios — ${selectedSchool?.name || "FI-ULA"} (${periodCode})`}
          className="h-[calc(100vh-140px)] min-h-[760px] w-full border-0 bg-slate-100"
        />
      </div>
    </div>
  );
}
