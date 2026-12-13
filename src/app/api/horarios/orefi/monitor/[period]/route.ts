import { NextResponse } from "next/server";
import { requireHorariosOrefi } from "@/lib/horarios-auth";
import { getAcademicPeriod, getMonitorForPeriod } from "@/lib/horarios-db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ period: string }> }
) {
  const auth = await requireHorariosOrefi();
  if (auth.error) return auth.error;

  const { period: rawPeriod } = await context.params;
  const periodCode = decodeURIComponent(rawPeriod);

  if (!getAcademicPeriod(periodCode)) {
    return NextResponse.json(
      { detail: `Período '${periodCode}' no encontrado.` },
      { status: 404 }
    );
  }

  return NextResponse.json(getMonitorForPeriod(periodCode));
}
