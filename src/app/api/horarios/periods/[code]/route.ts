import { NextResponse } from "next/server";
import { getAcademicPeriod } from "@/lib/horarios-db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const period = getAcademicPeriod(decodeURIComponent(code));
  if (!period) {
    return NextResponse.json(
      { detail: `Período '${code}' no encontrado.` },
      { status: 404 }
    );
  }
  return NextResponse.json(period);
}
