import type { Metadata } from "next";
import { PlanificadorWorkspaceClient } from "@/components/PlanificadorWorkspaceClient";
import {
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

  const requestedSchool =
    params.school && schools.some((s) => s.id === params.school)
      ? params.school
      : "electrica";

  return (
    <PlanificadorWorkspaceClient
      schools={schools}
      periods={periods}
      initialSchoolId={requestedSchool}
      initialPeriodCode={requestedPeriod}
    />
  );
}
