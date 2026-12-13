import { NextResponse } from "next/server";
import { canManageScope, getCurrentUser } from "./auth";
import type { ScheduleBlock } from "./horarios-collisions";
import type { AcademicPeriodOut, PeriodStatus } from "./horarios-db";
import type { ContentScope, PortalUser, SafePortalUser } from "./types";

const SCHEDULE_SCHOOL_IDS = new Set([
  "electrica",
  "mecanica",
  "civil",
  "sistemas",
  "geologica",
  "quimica",
  "basica",
]);

export interface HorariosSessionUser {
  id: string;
  username: string;
  fullName: string;
  role: "orefi" | "secretaria";
  schoolId: string | null;
  allowedSchools: string[];
  email: string;
  active: boolean;
}

export function mapPortalUserToHorariosUser(
  user: SafePortalUser | PortalUser
): HorariosSessionUser {
  const isOrefi = user.role === "super_admin";
  const allowedSchools = isOrefi
    ? Array.from(SCHEDULE_SCHOOL_IDS)
    : user.assignedScopes.filter((s) => SCHEDULE_SCHOOL_IDS.has(s));

  return {
    id: user.id,
    username: user.email,
    fullName: user.name,
    role: isOrefi ? "orefi" : "secretaria",
    schoolId: isOrefi ? null : allowedSchools[0] || null,
    allowedSchools,
    email: user.email,
    active: user.active,
  };
}

export async function requireHorariosStaff(schoolId: string): Promise<
  | { user: SafePortalUser; error?: undefined }
  | { user?: undefined; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { detail: "Sesión requerida. Inicia sesión en el Panel Administrador." },
        { status: 401 }
      ),
    };
  }

  if (
    !SCHEDULE_SCHOOL_IDS.has(schoolId) ||
    !canManageScope(user, schoolId as ContentScope)
  ) {
    return {
      error: NextResponse.json(
        { detail: "No tienes permisos para modificar los horarios de esta escuela." },
        { status: 403 }
      ),
    };
  }

  return { user };
}

export async function requireHorariosOrefi(): Promise<
  | { user: SafePortalUser; error?: undefined }
  | { user?: undefined; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { detail: "Sesión requerida. Inicia sesión como Super Administrador." },
        { status: 401 }
      ),
    };
  }

  if (user.role !== "super_admin") {
    return {
      error: NextResponse.json(
        { detail: "Acceso exclusivo para el Super Administrador / OREFI." },
        { status: 403 }
      ),
    };
  }

  return { user };
}

export function ensurePeriodWritable(
  period: AcademicPeriodOut,
  user: SafePortalUser
): NextResponse | null {
  if (period.status === "closed" && user.role !== "super_admin") {
    return NextResponse.json(
      { detail: `El período ${period.code} fue cerrado por OREFI (solo lectura).` },
      { status: 403 }
    );
  }
  return null;
}

export function validateBlocksInput(raw: unknown): {
  blocks?: ScheduleBlock[];
  error?: string;
} {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { error: "Debes incluir al menos un bloque horario." };
  }

  const clean: ScheduleBlock[] = [];
  for (const item of raw) {
    const b = item as { d?: unknown; s?: unknown; e?: unknown; loc?: unknown };
    const d = Number(b.d);
    const s = Number(b.s);
    const e = Number(b.e);
    const loc = String(b.loc ?? "").trim().slice(0, 120);

    if (!Number.isInteger(d) || d < 1 || d > 6) {
      return { error: "Día inválido en bloque horario (debe ser Lunes=1 a Sábado=6)." };
    }
    if (!Number.isInteger(s) || s < 7 || s > 20) {
      return { error: "Hora de inicio inválida (debe estar entre 7 y 20)." };
    }
    if (!Number.isInteger(e) || e < 8 || e > 21 || e <= s) {
      return { error: "La hora de fin debe ser mayor a la hora de inicio (entre 8 y 21)." };
    }
    clean.push({ d, s, e, loc });
  }

  return { blocks: clean };
}

export function isValidPeriodStatus(val: unknown): val is PeriodStatus {
  return val === "planning" || val === "active" || val === "closed";
}
