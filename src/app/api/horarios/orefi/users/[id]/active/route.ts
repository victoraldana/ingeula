import { NextResponse } from "next/server";
import { readDatabase, writeDatabase } from "@/lib/db";
import {
  mapPortalUserToHorariosUser,
  requireHorariosOrefi,
} from "@/lib/horarios-auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireHorariosOrefi();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const db = readDatabase();
  const target = db.users.find((u) => u.id === id);

  if (!target) {
    return NextResponse.json(
      { detail: "Usuario no encontrado." },
      { status: 404 }
    );
  }

  try {
    const body = (await request.json()) as { active?: boolean };
    const nextActive = Boolean(body.active);

    if (target.role === "super_admin" && !nextActive) {
      const otherActive = db.users.filter(
        (u) => u.id !== id && u.role === "super_admin" && u.active
      ).length;
      if (otherActive === 0) {
        return NextResponse.json(
          { detail: "No puedes desactivar al único Super Administrador activo." },
          { status: 400 }
        );
      }
    }

    target.active = nextActive;
    writeDatabase(db);
    return NextResponse.json(mapPortalUserToHorariosUser(target));
  } catch {
    return NextResponse.json(
      { detail: "No se pudo cambiar el estado del usuario." },
      { status: 500 }
    );
  }
}
