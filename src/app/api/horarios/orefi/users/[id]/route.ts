import { NextResponse } from "next/server";
import { hashPassword, readDatabase, writeDatabase } from "@/lib/db";
import {
  mapPortalUserToHorariosUser,
  requireHorariosOrefi,
} from "@/lib/horarios-auth";
import { getScheduleSchool } from "@/lib/horarios-db";
import { ALL_SCOPES, type ContentScope } from "@/lib/types";

export async function PUT(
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
    const body = (await request.json()) as {
      username?: string;
      password?: string | null;
      fullName?: string;
      role?: "orefi" | "secretaria";
      schoolId?: string | null;
      email?: string;
      active?: boolean;
    };

    const rawEmail = String(body.email || "").trim().toLowerCase();
    const rawUser = String(body.username || "").trim().toLowerCase();
    const email = rawEmail.includes("@")
      ? rawEmail
      : rawUser.includes("@")
        ? rawUser
        : target.email;

    if (
      db.users.some((u) => u.id !== id && u.email.toLowerCase() === email)
    ) {
      return NextResponse.json(
        { detail: `El correo '${email}' ya está en uso.` },
        { status: 409 }
      );
    }

    const nextRole =
      body.role === "orefi" ? ("super_admin" as const) : ("school_admin" as const);
    const nextActive = body.active !== false;

    if (
      target.role === "super_admin" &&
      (nextRole !== "super_admin" || !nextActive)
    ) {
      const otherActive = db.users.filter(
        (u) => u.id !== id && u.role === "super_admin" && u.active
      ).length;
      if (otherActive === 0) {
        return NextResponse.json(
          { detail: "Debe quedar al menos un Super Administrador activo." },
          { status: 400 }
        );
      }
    }

    let nextScopes: ContentScope[];
    if (nextRole === "super_admin") {
      nextScopes = [...ALL_SCOPES];
    } else {
      const schoolId = String(body.schoolId || "").trim();
      if (!schoolId || !getScheduleSchool(schoolId)) {
        return NextResponse.json(
          { detail: "Debes asignar una Escuela de Ingeniería válida." },
          { status: 400 }
        );
      }
      nextScopes = [schoolId as ContentScope];
    }

    target.name = String(body.fullName || "").trim() || target.name;
    target.email = email;
    target.role = nextRole;
    target.assignedScopes = nextScopes;
    target.active = nextActive;

    if (typeof body.password === "string" && body.password.trim().length > 0) {
      if (body.password.trim().length < 6) {
        return NextResponse.json(
          { detail: "La contraseña debe tener al menos 6 caracteres." },
          { status: 400 }
        );
      }
      target.passwordHash = hashPassword(body.password.trim());
    }

    writeDatabase(db);
    return NextResponse.json(mapPortalUserToHorariosUser(target));
  } catch {
    return NextResponse.json(
      { detail: "No se pudo actualizar el usuario." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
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

  if (target.id === auth.user.id) {
    return NextResponse.json(
      { detail: "No puedes eliminar tu propia cuenta activa." },
      { status: 400 }
    );
  }

  if (target.role === "super_admin") {
    const otherActive = db.users.filter(
      (u) => u.id !== id && u.role === "super_admin" && u.active
    ).length;
    if (otherActive === 0) {
      return NextResponse.json(
        { detail: "No puedes eliminar al único Super Administrador activo." },
        { status: 400 }
      );
    }
  }

  db.users = db.users.filter((u) => u.id !== id);
  writeDatabase(db);
  return new NextResponse(null, { status: 204 });
}
