import { NextResponse } from "next/server";
import { canManageScope, getCurrentUser } from "@/lib/auth";
import { listElectricaCensoRecords } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  if (!canManageScope(user, "electrica")) {
    return NextResponse.json(
      { error: "No tienes permisos para consultar los resultados del Censo de Ingeniería Eléctrica." },
      { status: 403 }
    );
  }

  const records = listElectricaCensoRecords();
  return NextResponse.json({ records });
}
