import { NextResponse } from "next/server";
import {
  buildScheduleResponse,
  getAcademicPeriod,
  getScheduleSchool,
} from "@/lib/horarios-db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ school: string; period: string }> }
) {
  const { school: schoolId, period: rawPeriod } = await context.params;
  const periodCode = decodeURIComponent(rawPeriod);

  const school = getScheduleSchool(schoolId);
  if (!school) {
    return NextResponse.json(
      { detail: `Escuela '${schoolId}' no encontrada.` },
      { status: 404 }
    );
  }

  const period = getAcademicPeriod(periodCode);
  if (!period) {
    return NextResponse.json(
      { detail: `Período lectivo '${periodCode}' no encontrado.` },
      { status: 404 }
    );
  }

  return NextResponse.json(buildScheduleResponse(school, periodCode));
}
