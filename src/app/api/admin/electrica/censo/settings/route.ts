import { NextResponse } from "next/server";
import { canManageScope, getCurrentUser } from "@/lib/auth";
import { setElectricaCensoAllowEdit } from "@/lib/db";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  if (!canManageScope(user, "electrica")) {
    return NextResponse.json(
      {
        error:
          "No tienes permisos para modificar la configuración del Censo de Ingeniería Eléctrica.",
      },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as { allowEdit?: boolean };
    if (typeof body.allowEdit !== "boolean") {
      return NextResponse.json(
        { error: "El campo allowEdit debe ser booleano." },
        { status: 400 }
      );
    }

    const allowEdit = setElectricaCensoAllowEdit(body.allowEdit);
    return NextResponse.json({ ok: true, allowEdit });
  } catch {
    return NextResponse.json(
      { error: "No se pudo actualizar la configuración." },
      { status: 500 }
    );
  }
}
