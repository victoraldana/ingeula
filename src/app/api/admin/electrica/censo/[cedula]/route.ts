import { NextResponse } from "next/server";
import { canManageScope, getCurrentUser } from "@/lib/auth";
import { deleteElectricaCensoRecord } from "@/lib/db";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ cedula: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  if (!canManageScope(user, "electrica")) {
    return NextResponse.json(
      { error: "No tienes permisos para eliminar expedientes del Censo de Ingeniería Eléctrica." },
      { status: 403 }
    );
  }

  const { cedula } = await context.params;
  const decodedCedula = decodeURIComponent(cedula || "").trim();
  if (!decodedCedula) {
    return NextResponse.json({ error: "Cédula inválida." }, { status: 400 });
  }

  const deleted = deleteElectricaCensoRecord(decodedCedula);
  if (!deleted) {
    return NextResponse.json(
      { error: "Expediente no encontrado." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
