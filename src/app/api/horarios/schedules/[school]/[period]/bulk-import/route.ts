import { NextResponse } from "next/server";
import {
  ensurePeriodWritable,
  requireHorariosStaff,
  validateBlocksInput,
} from "@/lib/horarios-auth";
import {
  bulkImportScheduleCourses,
  getAcademicPeriod,
  getScheduleSchool,
} from "@/lib/horarios-db";

export async function POST(
  request: Request,
  context: { params: Promise<{ school: string; period: string }> }
) {
  const { school: schoolId, period: rawPeriod } = await context.params;
  const periodCode = decodeURIComponent(rawPeriod);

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

  try {
    const body = (await request.json()) as {
      courses?: Array<{
        semester_num?: number;
        name?: string;
        prof?: string;
        blocks?: unknown;
      }>;
      only_clean?: boolean;
      allow_elective_overlap?: boolean;
    };

    const rawCourses = Array.isArray(body.courses) ? body.courses : [];
    const normalized = rawCourses.map((c) => {
      const check = validateBlocksInput(c.blocks);
      return {
        semesterNum: Number(c.semester_num),
        name: String(c.name || "").trim(),
        prof: String(c.prof || "Por asignar").trim() || "Por asignar",
        blocks: check.blocks || [],
      };
    });

    const result = bulkImportScheduleCourses({
      school,
      periodCode,
      courses: normalized,
      onlyClean: body.only_clean !== false,
      allowElectiveOverlap: body.allow_elective_overlap !== false,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { detail: "No se pudo completar la importación masiva." },
      { status: 500 }
    );
  }
}
