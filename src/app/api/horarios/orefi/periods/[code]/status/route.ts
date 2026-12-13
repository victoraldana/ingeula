import { NextResponse } from "next/server";
import { isValidPeriodStatus, requireHorariosOrefi } from "@/lib/horarios-auth";
import { updateAcademicPeriodStatus } from "@/lib/horarios-db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const auth = await requireHorariosOrefi();
  if (auth.error) return auth.error;

  const { code: rawCode } = await context.params;
  const code = decodeURIComponent(rawCode);

  try {
    const body = (await request.json()) as { status?: string };
    if (!isValidPeriodStatus(body.status)) {
      return NextResponse.json(
        { detail: "Estado de período inválido (use planning, active o closed)." },
        { status: 400 }
      );
    }

    const updated = updateAcademicPeriodStatus(code, body.status);
    if (!updated) {
      return NextResponse.json(
        { detail: `Período '${code}' no encontrado.` },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { detail: "No se pudo cambiar el estado del período." },
      { status: 500 }
    );
  }
}
