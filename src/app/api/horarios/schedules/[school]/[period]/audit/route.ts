import { NextResponse } from "next/server";
import { computeSchoolAudit } from "@/lib/horarios-collisions";
import {
  getAcademicPeriod,
  getCoursesWithBlocks,
  getScheduleSchool,
} from "@/lib/horarios-db";

export async function GET(
  request: Request,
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

  const { searchParams } = new URL(request.url);
  const allowElectiveOverlap =
    searchParams.get("allow_elective_overlap") !== "false";

  const courses = getCoursesWithBlocks(schoolId, periodCode);
  return NextResponse.json(computeSchoolAudit(courses, allowElectiveOverlap));
}
