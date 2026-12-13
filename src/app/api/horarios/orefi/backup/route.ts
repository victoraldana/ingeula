import { NextResponse } from "next/server";
import { requireHorariosOrefi } from "@/lib/horarios-auth";
import { exportHorariosBackup } from "@/lib/horarios-db";

export async function GET() {
  const auth = await requireHorariosOrefi();
  if (auth.error) return auth.error;

  return NextResponse.json(exportHorariosBackup());
}
