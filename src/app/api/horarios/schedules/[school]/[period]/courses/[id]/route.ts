import { NextResponse } from "next/server";
import {
  ensurePeriodWritable,
  requireHorariosStaff,
  validateBlocksInput,
} from "@/lib/horarios-auth";
import {
  evaluateCourseConflicts,
  SCHEDULE_ROMAN,
} from "@/lib/horarios-collisions";
import {
  deleteScheduleCourse,
  getAcademicPeriod,
  getCourseById,
  getCoursesWithBlocks,
  getScheduleSchool,
  updateScheduleCourse,
} from "@/lib/horarios-db";

export async function PUT(
  request: Request,
  context: { params: Promise<{ school: string; period: string; id: string }> }
) {
  const { school: schoolId, period: rawPeriod, id } = await context.params;
  const periodCode = decodeURIComponent(rawPeriod);
  const courseId = Number(id);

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

  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json({ detail: "ID de materia inválido." }, { status: 400 });
  }

  const existingCourse = getCourseById(schoolId, periodCode, courseId);
  if (!existingCourse) {
    return NextResponse.json(
      { detail: "Materia no encontrada." },
      { status: 404 }
    );
  }

  try {
    const body = (await request.json()) as {
      semester_num?: number;
      name?: string;
      prof?: string;
      blocks?: unknown;
      strict_mode?: boolean;
      allow_elective_overlap?: boolean;
      force_override?: boolean;
    };

    const semesterNum = Number(body.semester_num);
    const name = String(body.name || "").trim();
    const prof = String(body.prof || "Por asignar").trim() || "Por asignar";
    const strictMode = body.strict_mode !== false;
    const allowElectiveOverlap = body.allow_elective_overlap !== false;
    const forceOverride = Boolean(body.force_override);

    if (!name) {
      return NextResponse.json(
        { detail: "El nombre de la asignatura es obligatorio." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(semesterNum) ||
      semesterNum < 1 ||
      semesterNum > school.semestersCount
    ) {
      return NextResponse.json(
        { detail: "Número de semestre inválido para esta escuela." },
        { status: 400 }
      );
    }

    const blocksCheck = validateBlocksInput(body.blocks);
    if (blocksCheck.error || !blocksCheck.blocks) {
      return NextResponse.json(
        { detail: blocksCheck.error || "Bloques horarios inválidos." },
        { status: 400 }
      );
    }

    const existing = getCoursesWithBlocks(schoolId, periodCode);
    const conflicts = evaluateCourseConflicts({
      existingCourses: existing,
      semesterNum,
      candidateName: name,
      candidateProf: prof,
      candidateBlocks: blocksCheck.blocks,
      excludeCourseId: courseId,
      allowElectiveOverlap,
    });

    if (conflicts.internalOverlaps.length > 0) {
      return NextResponse.json(
        { detail: "Los bloques horarios de la misma materia se solapan entre sí." },
        { status: 400 }
      );
    }

    if (strictMode && !forceOverride && conflicts.sameSemCritical.length > 0) {
      const first = conflicts.sameSemCritical[0];
      return NextResponse.json(
        {
          detail: {
            message: `Colisión en ${SCHEDULE_ROMAN[semesterNum - 1]} SEMESTRE con '${first.otherCourseName}'.`,
            conflicts: conflicts.sameSemCritical,
          },
        },
        { status: 409 }
      );
    }

    const updated = updateScheduleCourse({
      schoolId,
      periodCode,
      courseId,
      semesterNum,
      name,
      prof,
      blocks: blocksCheck.blocks,
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { detail: "No se pudo actualizar la asignatura." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ school: string; period: string; id: string }> }
) {
  const { school: schoolId, period: rawPeriod, id } = await context.params;
  const periodCode = decodeURIComponent(rawPeriod);
  const courseId = Number(id);

  const auth = await requireHorariosStaff(schoolId);
  if (auth.error) return auth.error;

  const period = getAcademicPeriod(periodCode);
  if (!period) {
    return NextResponse.json(
      { detail: `Período lectivo '${periodCode}' no encontrado.` },
      { status: 404 }
    );
  }

  const readOnlyErr = ensurePeriodWritable(period, auth.user);
  if (readOnlyErr) return readOnlyErr;

  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json({ detail: "ID inválido." }, { status: 400 });
  }

  const deleted = deleteScheduleCourse(schoolId, periodCode, courseId);
  if (!deleted) {
    return NextResponse.json(
      { detail: "Materia no encontrada." },
      { status: 404 }
    );
  }

  return new NextResponse(null, { status: 204 });
}
