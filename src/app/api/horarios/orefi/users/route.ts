import crypto from "crypto";
import { NextResponse } from "next/server";
import { hashPassword, readDatabase, writeDatabase } from "@/lib/db";
import {
  mapPortalUserToHorariosUser,
  requireHorariosOrefi,
} from "@/lib/horarios-auth";
import { getScheduleSchool } from "@/lib/horarios-db";
import { ALL_SCOPES, type ContentScope } from "@/lib/types";

export async function GET() {
  const auth = await requireHorariosOrefi();
  if (auth.error) return auth.error;

  const db = readDatabase();
  const users = db.users.map(mapPortalUserToHorariosUser);
  return NextResponse.json(users);
}

export async function POST(request: Request) {
  const auth = await requireHorariosOrefi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
      fullName?: string;
      role?: "orefi" | "secretaria";
      schoolId?: string | null;
      email?: string;
      active?: boolean;
    };

    const fullName = String(body.fullName || "").trim();
    const rawEmail = String(body.email || "").trim().toLowerCase();
    const rawUser = String(body.username || "").trim().toLowerCase();
    const email = rawEmail.includes("@")
      ? rawEmail
      : rawUser.includes("@")
        ? rawUser
        : rawUser
          ? `${rawUser}@ingeula.org`
          : "";
    const password = String(body.password || "");
    const role = body.role === "orefi" ? "orefi" : "secretaria";

    if (!fullName || !email || !email.includes("@")) {
      return NextResponse.json(
        { detail: "Nombre completo y correo electrónico son obligatorios." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { detail: "La contraseña debe tener al menos 6 caracteres." },
        { status: 400 }
      );
    }

    let assignedScopes: ContentScope[];
    if (role === "orefi") {
      assignedScopes = [...ALL_SCOPES];
    } else {
      const schoolId = String(body.schoolId || "").trim();
      if (!schoolId || !getScheduleSchool(schoolId)) {
        return NextResponse.json(
          { detail: "Debes asignar una Escuela de Ingeniería válida." },
          { status: 400 }
        );
      }
      assignedScopes = [schoolId as ContentScope];
    }

    const db = readDatabase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json(
        { detail: `Ya existe un usuario con el correo '${email}'.` },
        { status: 409 }
      );
    }

    const newUser = {
      id: `usr_${crypto.randomBytes(6).toString("hex")}`,
      name: fullName,
      email,
      passwordHash: hashPassword(password),
      role: role === "orefi" ? ("super_admin" as const) : ("school_admin" as const),
      assignedScopes,
      active: body.active !== false,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDatabase(db);

    return NextResponse.json(mapPortalUserToHorariosUser(newUser), {
      status: 201,
    });
  } catch {
    return NextResponse.json(
      { detail: "No se pudo crear el usuario." },
      { status: 500 }
    );
  }
}
