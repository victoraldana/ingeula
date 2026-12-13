import { NextResponse } from "next/server";
import { ensurePeriodWritable, requireHorariosStaff } from "@/lib/horarios-auth";
import {
  copyScheduleFromPeriod,
  getAcademicPeriod,
  getCoursesWithBlocks,
  getScheduleSchool,
} from "@/lib/horarios-db";

export async function POST(
  _request: Request,
  context: {
    params: Promise<{ school: string; period: string; sourcePeriod: string }>;
  }
) {
  const {
    school: schoolId,
    period: rawPeriod,
    sourcePeriod: rawSource,
  } = await context.params;
  const periodCode = decodeURIComponent(rawPeriod);
  const sourcePeriodCode = decodeURIComponent(rawSource);

  const auth = await requireHorariosStaff(schoolId);
  if (auth.error) return auth.error;

  const school = getScheduleSchool(schoolId);
  if (!school) {
    return NextResponse.json(
      { detail: `Escuela '${schoolId}' no encontrada.` },
      { status: 404 }
    );
  }
  const targetPeriod = getAcademicPeriod(periodCode);
  if (!targetPeriod) {
    return NextResponse.json(
      { detail: `Período lectivo '${periodCode}' no encontrado.` },
      { status: 404 }
    );
  }
  const readOnlyErr = ensurePeriodWritable(targetPeriod, auth.user);
  if (readOnlyErr) return readOnlyErr;

  const sourcePeriod = getAcademicPeriod(sourcePeriodCode);
  if (!sourcePeriod) {
    return NextResponse.json(
      { detail: `Período origen '${sourcePeriodCode}' no encontrado.` },
      { status: 404 }
    );
  }

  const sourceCourses = getCoursesWithBlocks(schoolId, sourcePeriodCode);
  if (sourceCourses.length === 0) {
    return NextResponse.json(
      {
        detail: `El período ${sourcePeriodCode} no tiene materias cargadas para esta escuela.`,
      },
      { status: 400 }
    );
  }

  const result = copyScheduleFromPeriod(schoolId, periodCode, sourcePeriodCode);
  return NextResponse.json(result);
}
