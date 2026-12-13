import { NextResponse } from "next/server";
import { getHorariosDb } from "@/lib/horarios-db";

export async function GET() {
  const db = getHorariosDb();
  db.prepare("SELECT 1").get();
  return NextResponse.json({ status: "ok", database: "sqlite" });
}
