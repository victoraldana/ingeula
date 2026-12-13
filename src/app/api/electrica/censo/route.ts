import { NextResponse } from "next/server";
import {
  ELECTRICA_ITEM_MAP,
  VALID_SEMESTERS,
} from "@/data/electrica-pensum";
import {
  getElectricaCensoAllowEdit,
  getElectricaCensoRecord,
  upsertElectricaCensoRecord,
} from "@/lib/db";
import type { ElectricaCensoRecord } from "@/lib/types";

export async function GET() {
  return NextResponse.json({
    allowEdit: getElectricaCensoAllowEdit(),
  });
}

function normalizeCedula(raw: string): string {
  let clean = raw.toUpperCase().replace(/[^VE0-9]/g, "");
  if (!clean) return "";

  let prefix = "V";
  if (clean.startsWith("V") || clean.startsWith("E")) {
    prefix = clean[0];
    clean = clean.slice(1);
  }

  let digits = clean.replace(/\D/g, "");
  if (!digits) return prefix;
  digits = digits.replace(/^0+/, "");
  return `${prefix}0${digits}`;
}

function isValidCedula(val: string): boolean {
  return /^[VE]0[1-9][0-9]{5,8}$/.test(val);
}

function filterValidIds(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const raw of input) {
    const id = String(raw || "").trim();
    if (id && ELECTRICA_ITEM_MAP[id] && !seen.has(id)) {
      seen.add(id);
      valid.push(id);
    }
  }
  return valid;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      estudiante?: {
        nombre?: string;
        cedula?: string;
        semestre?: string;
        correo?: string;
        telefono?: string;
      };
      approvedIds?: unknown;
      currentIds?: unknown;
      nextIds?: unknown;
    };

    const est = body.estudiante || {};
    const nombre = String(est.nombre || "").trim().slice(0, 140);
    const cedula = normalizeCedula(String(est.cedula || "").trim());
    const semestre = String(est.semestre || "").trim().toUpperCase();
    const correo = String(est.correo || "").trim().toLowerCase().slice(0, 140);
    const telefono = String(est.telefono || "").trim().slice(0, 40);

    if (nombre.length < 3) {
      return NextResponse.json(
        { error: "Ingresa tu nombre y apellido completo." },
        { status: 400 }
      );
    }

    if (!isValidCedula(cedula)) {
      return NextResponse.json(
        { error: "La cédula debe tener el formato V0 seguido de tu número (ej. V027709713)." },
        { status: 400 }
      );
    }

    if (!VALID_SEMESTERS.includes(semestre as (typeof VALID_SEMESTERS)[number])) {
      return NextResponse.json(
        { error: "Selecciona un semestre cursante válido (I al X)." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      return NextResponse.json(
        { error: "Ingresa un correo electrónico válido." },
        { status: 400 }
      );
    }

    if (telefono.replace(/\D/g, "").length < 7) {
      return NextResponse.json(
        { error: "Ingresa un número de teléfono válido." },
        { status: 400 }
      );
    }

    const existing = getElectricaCensoRecord(cedula);
    const allowEdit = getElectricaCensoAllowEdit();
    if (existing && !allowEdit) {
      return NextResponse.json(
        {
          error:
            "Ya existe una planificación registrada para esta cédula y la Coordinación de Ingeniería Eléctrica tiene deshabilitada la edición en este momento.",
          code: "EDIT_DISABLED",
        },
        { status: 403 }
      );
    }

    const approvedIds = filterValidIds(body.approvedIds);
    const approvedSet = new Set(approvedIds);

    const currentIds = filterValidIds(body.currentIds).filter(
      (id) => !approvedSet.has(id)
    );
    const currentSet = new Set(currentIds);

    const nextIds = filterValidIds(body.nextIds).filter(
      (id) => !approvedSet.has(id) && !currentSet.has(id)
    );

    const sumUC = (ids: string[]) =>
      ids.reduce((acc, id) => acc + (ELECTRICA_ITEM_MAP[id]?.uc || 0), 0);

    const ucAprobadas = sumUC(approvedIds);
    const ucCursando = sumUC(currentIds);
    const ucSolicitadas = sumUC(nextIds);

    const materiasRegularesAprobadas = approvedIds.filter(
      (id) => !ELECTRICA_ITEM_MAP[id]?.isSpecialCommunity
    ).length;

    const porcentajeConsolidado = Math.min(
      100,
      Math.round((materiasRegularesAprobadas / 50) * 100)
    );

    const now = new Date().toISOString();
    const record: ElectricaCensoRecord = {
      timestamp: now,
      updatedAt: now,
      estudiante: {
        nombre,
        cedula,
        semestre,
        correo,
        telefono,
      },
      avance: {
        ucAprobadas,
        ucCursando,
        ucSolicitadas,
        materiasRegularesAprobadas,
        porcentajeConsolidado,
      },
      approvedIds,
      currentIds,
      nextIds,
      materiasVistas: approvedIds.map((id) => ELECTRICA_ITEM_MAP[id].name),
      materiasCursando: currentIds.map((id) => ELECTRICA_ITEM_MAP[id].name),
      materiasSolicitadasProximoSemestre: nextIds.map(
        (id) => ELECTRICA_ITEM_MAP[id].name
      ),
    };

    const saved = upsertElectricaCensoRecord(record);

    return NextResponse.json(
      {
        ok: true,
        updated: Boolean(existing),
        cedula: saved.estudiante.cedula,
        updatedAt: saved.updatedAt,
        avance: saved.avance,
      },
      { status: existing ? 200 : 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "No se pudo registrar la planificación en el censo." },
      { status: 500 }
    );
  }
}
