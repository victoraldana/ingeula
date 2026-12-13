import { NextResponse } from "next/server";
import { isValidPeriodStatus, requireHorariosOrefi } from "@/lib/horarios-auth";
import {
  deleteAcademicPeriod,
  updateAcademicPeriod,
  type PeriodMilestoneOut,
} from "@/lib/horarios-db";

export async function PUT(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const auth = await requireHorariosOrefi();
  if (auth.error) return auth.error;

  const { code: rawCode } = await context.params;
  const code = decodeURIComponent(rawCode);

  try {
    const body = (await request.json()) as {
      name?: string;
      status?: string;
      planningStart?: string;
      planningEnd?: string;
      classesStart?: string;
      classesEnd?: string;
      milestones?: Array<{
        desc?: string;
        start?: string;
        end?: string;
        highlight?: boolean;
      }>;
    };

    const status = isValidPeriodStatus(body.status) ? body.status : "planning";
    const milestones: PeriodMilestoneOut[] = Array.isArray(body.milestones)
      ? body.milestones
          .map((m) => ({
            desc: String(m.desc || "").trim(),
            start: String(m.start || "").trim(),
            end: String(m.end || m.start || "").trim(),
            highlight: Boolean(m.highlight),
          }))
          .filter((m) => m.desc.length > 0)
      : [];

    const updated = updateAcademicPeriod(code, {
      name: String(body.name || "").trim() || `Período Lectivo ${code}`,
      status,
      planningStart: String(body.planningStart || "").trim(),
      planningEnd: String(body.planningEnd || "").trim(),
      classesStart: String(body.classesStart || "").trim(),
      classesEnd: String(body.classesEnd || "").trim(),
      milestones,
    });

    if (!updated) {
      return NextResponse.json(
        { detail: `Período '${code}' no encontrado.` },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { detail: "No se pudo actualizar el período lectivo." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const auth = await requireHorariosOrefi();
  if (auth.error) return auth.error;

  const { code: rawCode } = await context.params;
  const code = decodeURIComponent(rawCode);

  const res = deleteAcademicPeriod(code);
  if (!res.ok) {
    return NextResponse.json(
      { detail: res.error || "No se pudo eliminar el período." },
      { status: res.status || 400 }
    );
  }

  return new NextResponse(null, { status: 204 });
}
