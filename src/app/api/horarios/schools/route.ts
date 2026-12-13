import { NextResponse } from "next/server";
import { listScheduleSchools } from "@/lib/horarios-db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period");
  const schools = listScheduleSchools(period);
  return NextResponse.json(schools);
}
