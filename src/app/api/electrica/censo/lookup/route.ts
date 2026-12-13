import { NextResponse } from "next/server";
import {
  getElectricaCensoAllowEdit,
  getElectricaCensoRecord,
} from "@/lib/db";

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawCedula = searchParams.get("cedula") || "";
  const cedula = normalizeCedula(rawCedula.trim());

  if (!isValidCedula(cedula)) {
    return NextResponse.json(
      {
        error:
          "Formato de cédula inválido. Usa el formato V0 seguido de tu número (ej. V027709713).",
      },
      { status: 400 }
    );
  }

  const allowEdit = getElectricaCensoAllowEdit();
  const record = getElectricaCensoRecord(cedula);

  if (!record) {
    return NextResponse.json({
      found: false,
      cedula,
      allowEdit,
      record: null,
    });
  }

  return NextResponse.json({
    found: true,
    cedula,
    allowEdit,
    record,
  });
}
