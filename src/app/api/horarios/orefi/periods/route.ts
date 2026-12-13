import { NextResponse } from "next/server";
import { isValidPeriodStatus, requireHorariosOrefi } from "@/lib/horarios-auth";
import {
  createAcademicPeriod,
  getAcademicPeriod,
  type PeriodMilestoneOut,
} from "@/lib/horarios-db";

export async function POST(request: Request) {
  const auth = await requireHorariosOrefi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      code?: string;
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

    const code = String(body.code || "").trim().toUpperCase();
    if (code.length < 3 || code.length > 24) {
      return NextResponse.json(
        { detail: "El código del período debe tener entre 3 y 24 caracteres." },
        { status: 400 }
      );
    }

    if (getAcademicPeriod(code)) {
      return NextResponse.json(
        { detail: `Ya existe un período con código '${code}'.` },
        { status: 409 }
      );
    }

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

    const created = createAcademicPeriod({
      code,
      name: String(body.name || "").trim() || `Período Lectivo ${code}`,
      status,
      planningStart: String(body.planningStart || "").trim(),
      planningEnd: String(body.planningEnd || "").trim(),
      classesStart: String(body.classesStart || "").trim(),
      classesEnd: String(body.classesEnd || "").trim(),
      milestones,
    });

    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json(
      { detail: "No se pudo crear el período lectivo." },
      { status: 500 }
    );
  }
}
