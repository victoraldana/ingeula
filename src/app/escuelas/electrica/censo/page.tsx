import type { Metadata } from "next";
import { ElectricaCensoClient } from "@/components/ElectricaCensoClient";
import { getElectricaCensoAllowEdit } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Censo y Planificación de Materias · Ingeniería Eléctrica (EIE)",
  description:
    "Sistema interactivo de planificación académica, validación de prelaciones y censo de intención de materias para el próximo semestre de la Escuela de Ingeniería Eléctrica ULA.",
};

export default function ElectricaCensoPage() {
  const allowEdit = getElectricaCensoAllowEdit();
  return <ElectricaCensoClient initialAllowEdit={allowEdit} />;
}
