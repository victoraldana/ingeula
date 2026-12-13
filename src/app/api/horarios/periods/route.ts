import { NextResponse } from "next/server";
import { listAcademicPeriods } from "@/lib/horarios-db";

export async function GET() {
  return NextResponse.json(listAcademicPeriods());
}
