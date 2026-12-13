import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { StudentSchedulePlannerClient } from "@/components/StudentSchedulePlannerClient";
import {
  buildScheduleResponse,
  listAcademicPeriods,
  listScheduleSchools,
} from "@/lib/horarios-db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Planificador de Horarios · 7 Escuelas FI-ULA",
  description:
    "Planificador interactivo de horarios sin colisiones, oferta por semestre, calendario académico OREFI y exportación a PDF para las 7 escuelas de la Facultad de Ingeniería ULA.",
};

interface PlanificadorPageProps {
  searchParams: Promise<{ school?: string; period?: string }>;
}

export default async function PlanificadorPage({
  searchParams,
}: PlanificadorPageProps) {
  const params = await searchParams;
  const periods = listAcademicPeriods();

  const defaultPeriod =
    periods.find((p) => p.status === "active")?.code ||
    periods.find((p) => p.status === "planning")?.code ||
    periods[0]?.code ||
    "A-2026";

  const requestedPeriod =
    params.period && periods.some((p) => p.code === params.period)
      ? params.period
      : defaultPeriod;

  const schools = listScheduleSchools(requestedPeriod);
  const selectedSchool =
    schools.find((s) => s.id === params.school) ||
    schools.find((s) => s.id === "electrica") ||
    schools[0];

  const initialSchedule = buildScheduleResponse(selectedSchool, requestedPeriod);

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F4F7FB] py-8 lg:py-10">
      <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/escuelas"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0039A6] hover:text-[#001A4D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Directorio de Escuelas FI-ULA
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#0039A6] hover:text-[#0039A6]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#0039A6]" />
            Gestionar Oferta (Admin)
          </Link>
        </div>

        <StudentSchedulePlannerClient
          school={selectedSchool}
          periods={periods}
          initialPeriodCode={requestedPeriod}
          initialSchedule={initialSchedule}
          allSchools={schools}
        />
      </div>
    </div>
  );
}
