import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { mapPortalUserToHorariosUser } from "@/lib/horarios-auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ detail: "No autenticado." }, { status: 401 });
  }

  const mapped = mapPortalUserToHorariosUser(user);
  if (mapped.role !== "orefi" && mapped.allowedSchools.length === 0) {
    return NextResponse.json(
      { detail: "Tu cuenta no tiene escuelas asignadas para gestionar horarios." },
      { status: 403 }
    );
  }

  return NextResponse.json(mapped);
}
