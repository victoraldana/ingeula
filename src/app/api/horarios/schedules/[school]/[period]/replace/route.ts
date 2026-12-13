import { NextResponse } from "next/server";
import { ensurePeriodWritable, requireHorariosStaff } from "@/lib/horarios-auth";
import type { ScheduleBlock } from "@/lib/horarios-collisions";
import {
  getAcademicPeriod,
  getScheduleSchool,
  replaceFullSchedule,
} from "@/lib/horarios-db";

export async function PUT(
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
      semesters?: Array<{
        name: string;
        courses: Array<{ name?: string; prof?: string; blocks?: ScheduleBlock[] }>;
      }>;
    };

    if (!Array.isArray(body.semesters)) {
      return NextResponse.json(
        { detail: "Formato inválido: se esperaba una lista de semestres." },
        { status: 400 }
      );
    }

    const updated = replaceFullSchedule(school, periodCode, body.semesters);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { detail: "No se pudo reemplazar el horario." },
      { status: 500 }
    );
  }
}
