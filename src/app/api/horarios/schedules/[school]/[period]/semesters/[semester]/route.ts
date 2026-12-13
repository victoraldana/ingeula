import { NextResponse } from "next/server";
import { ensurePeriodWritable, requireHorariosStaff } from "@/lib/horarios-auth";
import {
  clearSemesterCourses,
  getAcademicPeriod,
  getScheduleSchool,
} from "@/lib/horarios-db";

export async function DELETE(
  _request: Request,
  context: {
    params: Promise<{ school: string; period: string; semester: string }>;
  }
) {
  const { school: schoolId, period: rawPeriod, semester } = await context.params;
  const periodCode = decodeURIComponent(rawPeriod);
  const semesterNum = Number(semester);

  const auth = await requireHorariosStaff(schoolId);
  if (auth.error) return auth.error;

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

  const readOnlyErr = ensurePeriodWritable(period, auth.user);
  if (readOnlyErr) return readOnlyErr;

  if (!Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 10) {
    return NextResponse.json({ detail: "Semestre inválido." }, { status: 400 });
  }

  clearSemesterCourses(schoolId, periodCode, semesterNum);
  return new NextResponse(null, { status: 204 });
}
