"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Download,
  ExternalLink,
  GraduationCap,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
  Printer,
  Database,
  FileSpreadsheet,
  TrendingUp,
  Lock,
  LockOpen,
} from "lucide-react";
import {
  ELECTRICA_COURSES,
  ELECTRICA_ELECTIVE_DEPARTMENTS,
  ELECTRICA_ELECTIVES,
  ELECTRICA_ITEM_MAP,
  ROMAN_NUMERALS,
  VALID_SEMESTERS,
  type ElectricaCurriculumItem,
} from "@/data/electrica-pensum";
import type { ElectricaCensoRecord } from "@/lib/types";

interface ElectricaCensoAdminPanelProps {
  initialRecords: ElectricaCensoRecord[];
  initialAllowEdit: boolean;
  onCountChange?: (count: number) => void;
}

type CensoSubTab = "demand" | "students" | "analytics";
type DemandSort = "most_requested" | "most_current" | "semester";

interface CourseStats {
  requestedTotal: number;
  requestedFirm: number;
  requestedConditional: number;
  currentCount: number;
  approvedCount: number;
}

interface RosterApplicant {
  cedula: string;
  nombre: string;
  semestre: string;
  correo: string;
  telefono: string;
  ucAprobadas: number;
  condicion: string;
  isFirm: boolean;
}

function downloadCsv(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export function ElectricaCensoAdminPanel({
  initialRecords,
  initialAllowEdit,
  onCountChange,
}: ElectricaCensoAdminPanelProps) {
  const [records, setRecords] = useState<ElectricaCensoRecord[]>(initialRecords);
  const [allowEdit, setAllowEdit] = useState<boolean>(initialAllowEdit);
  const [togglingEdit, setTogglingEdit] = useState(false);
  const [subTab, setSubTab] = useState<CensoSubTab>("demand");
  const [refreshing, setRefreshing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Demand filters
  const [demandSearch, setDemandSearch] = useState("");
  const [demandSemFilter, setDemandSemFilter] = useState("all");
  const [demandSort, setDemandSort] = useState<DemandSort>("most_requested");

  // Students filters
  const [studentSearch, setStudentSearch] = useState("");
  const [studentSemFilter, setStudentSemFilter] = useState("all");

  // Modals
  const [selectedRosterItemId, setSelectedRosterItemId] = useState<string | null>(null);
  const [selectedStudentCedula, setSelectedStudentCedula] = useState<string | null>(null);
  const [deletingCedula, setDeletingCedula] = useState<string | null>(null);

  async function handleRefresh() {
    setRefreshing(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/electrica/censo", { cache: "no-store" });
      const data = (await res.json()) as {
        records?: ElectricaCensoRecord[];
        allowEdit?: boolean;
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.records)) {
        setErrorMessage(data.error || "No se pudieron cargar los resultados del censo.");
        return;
      }
      setRecords(data.records);
      if (typeof data.allowEdit === "boolean") {
        setAllowEdit(data.allowEdit);
      }
      onCountChange?.(data.records.length);
      setStatusMessage(
        `Datos actualizados desde SQLite (${data.records.length} expedientes registrados).`
      );
    } catch {
      setErrorMessage("Error de conexión al consultar la base de datos.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleToggleAllowEdit() {
    setTogglingEdit(true);
    setErrorMessage(null);
    setStatusMessage(null);
    const nextValue = !allowEdit;
    try {
      const res = await fetch("/api/admin/electrica/censo/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowEdit: nextValue }),
      });
      const data = (await res.json()) as { allowEdit?: boolean; error?: string };
      if (!res.ok || typeof data.allowEdit !== "boolean") {
        setErrorMessage(
          data.error || "No se pudo cambiar el permiso de edición."
        );
        return;
      }
      setAllowEdit(data.allowEdit);
      setStatusMessage(
        data.allowEdit
          ? "Edición habilitada: los estudiantes pueden consultar con su cédula y modificar su planificación registrada."
          : "Edición bloqueada: los estudiantes que ya enviaron su planificación solo podrán consultarla en modo lectura."
      );
    } catch {
      setErrorMessage("Error de conexión al guardar la configuración.");
    } finally {
      setTogglingEdit(false);
    }
  }

  async function handleDeleteStudent(cedula: string, nombre: string) {
    if (
      !window.confirm(
        `¿Eliminar definitivamente el expediente de ${nombre} (${cedula}) de la base de datos SQLite?`
      )
    ) {
      return;
    }

    setDeletingCedula(cedula);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const res = await fetch(
        `/api/admin/electrica/censo/${encodeURIComponent(cedula)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMessage(data.error || "No se pudo eliminar el expediente.");
        return;
      }
      const nextList = records.filter((r) => r.estudiante.cedula !== cedula);
      setRecords(nextList);
      onCountChange?.(nextList.length);
      if (selectedStudentCedula === cedula) {
        setSelectedStudentCedula(null);
      }
      setStatusMessage(`Expediente ${cedula} eliminado de la base de datos.`);
    } catch {
      setErrorMessage("Error de conexión al intentar eliminar el expediente.");
    } finally {
      setDeletingCedula(null);
    }
  }

  // Global KPIs
  const kpis = useMemo(() => {
    const total = records.length;
    if (total === 0) {
      return {
        total: 0,
        avgPct: 0,
        avgUC: 0,
        totalRequests: 0,
        avgRequests: "0.0",
        thesisNext: 0,
        servComNext: 0,
      };
    }

    let sumPct = 0;
    let sumUC = 0;
    let totalRequests = 0;
    let thesisNext = 0;
    let servComNext = 0;

    for (const r of records) {
      sumPct += r.avance.porcentajeConsolidado || 0;
      sumUC += r.avance.ucAprobadas || 0;
      const nextIds = r.nextIds || [];
      totalRequests += nextIds.length;
      if (nextIds.includes("trabgrado")) thesisNext++;
      if (nextIds.includes("servcom") || nextIds.includes("indsc")) servComNext++;
    }

    return {
      total,
      avgPct: Math.round(sumPct / total),
      avgUC: Math.round(sumUC / total),
      totalRequests,
      avgRequests: (totalRequests / total).toFixed(1),
      thesisNext,
      servComNext,
    };
  }, [records]);

  // Precompute stats per curriculum item
  const itemStatsMap = useMemo(() => {
    const map: Record<string, CourseStats> = {};
    for (const item of Object.values(ELECTRICA_ITEM_MAP)) {
      map[item.id] = {
        requestedTotal: 0,
        requestedFirm: 0,
        requestedConditional: 0,
        currentCount: 0,
        approvedCount: 0,
      };
    }

    for (const r of records) {
      const appSet = new Set(r.approvedIds || []);
      const curSet = new Set(r.currentIds || []);
      const nxtSet = new Set(r.nextIds || []);

      for (const id of appSet) {
        if (map[id]) map[id].approvedCount++;
      }
      for (const id of curSet) {
        if (map[id]) map[id].currentCount++;
      }
      for (const id of nxtSet) {
        const item = ELECTRICA_ITEM_MAP[id];
        if (!item || !map[id]) continue;
        map[id].requestedTotal++;
        const dependsOnCurrent = item.prereqs.some((pId) => curSet.has(pId));
        if (dependsOnCurrent) {
          map[id].requestedConditional++;
        } else {
          map[id].requestedFirm++;
        }
      }
    }

    return map;
  }, [records]);

  // Filtered and sorted obligatory courses
  const obligatoryRows = useMemo(() => {
    const q = demandSearch.trim().toLowerCase();
    const list = ELECTRICA_COURSES.map((c) => ({
      ...c,
      stats: itemStatsMap[c.id],
    })).filter((c) => {
      if (demandSemFilter !== "all" && String(c.semester) !== demandSemFilter) {
        return false;
      }
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });

    if (demandSort === "most_requested") {
      list.sort(
        (a, b) =>
          b.stats.requestedTotal - a.stats.requestedTotal || a.semester - b.semester
      );
    } else if (demandSort === "most_current") {
      list.sort(
        (a, b) =>
          b.stats.currentCount - a.stats.currentCount || a.semester - b.semester
      );
    } else {
      list.sort((a, b) => a.semester - b.semester);
    }

    return list;
  }, [demandSearch, demandSemFilter, demandSort, itemStatsMap]);

  const maxObligatoryDemand = useMemo(
    () => Math.max(1, ...obligatoryRows.map((c) => c.stats.requestedTotal)),
    [obligatoryRows]
  );

  // Filtered students
  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return records.filter((r) => {
      const est = r.estudiante;
      if (studentSemFilter !== "all" && est.semestre !== studentSemFilter) {
        return false;
      }
      if (q) {
        const matches =
          est.cedula.toLowerCase().includes(q) ||
          est.nombre.toLowerCase().includes(q) ||
          est.correo.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [records, studentSearch, studentSemFilter]);

  // Analytics data
  const analyticsData = useMemo(() => {
    const semCounts: Record<string, number> = {};
    for (const sem of VALID_SEMESTERS) {
      semCounts[sem] = 0;
    }
    for (const r of records) {
      if (semCounts[r.estudiante.semestre] !== undefined) {
        semCounts[r.estudiante.semestre]++;
      }
    }
    const maxSem = Math.max(1, ...Object.values(semCounts));

    const brackets = [
      {
        label: "Inicial (0% - 25% · Ciclo Básico)",
        min: 0,
        max: 25,
        count: 0,
        color: "bg-slate-600",
      },
      {
        label: "Intermedio (26% - 50% · Ciclo Profesional Inicial)",
        min: 26,
        max: 50,
        count: 0,
        color: "bg-blue-600",
      },
      {
        label: "Avanzado (51% - 75% · Mitad Superior)",
        min: 51,
        max: 75,
        count: 0,
        color: "bg-indigo-600",
      },
      {
        label: "Recta Final (76% - 100% · Semestres IX y X)",
        min: 76,
        max: 100,
        count: 0,
        color: "bg-emerald-600",
      },
    ];

    for (const r of records) {
      const p = r.avance.porcentajeConsolidado || 0;
      const b = brackets.find((br) => p >= br.min && p <= br.max);
      if (b) b.count++;
    }

    const topCurrent = ELECTRICA_COURSES.map((c) => ({
      ...c,
      stats: itemStatsMap[c.id],
    }))
      .sort((a, b) => b.stats.currentCount - a.stats.currentCount)
      .slice(0, 10);

    return { semCounts, maxSem, brackets, topCurrent };
  }, [records, itemStatsMap]);

  // Roster modal data
  const rosterModalData = useMemo<{
    item: ElectricaCurriculumItem;
    applicants: RosterApplicant[];
  } | null>(() => {
    if (!selectedRosterItemId) return null;
    const item = ELECTRICA_ITEM_MAP[selectedRosterItemId];
    if (!item) return null;

    const applicants: RosterApplicant[] = [];
    for (const r of records) {
      if (!(r.nextIds || []).includes(item.id)) continue;
      const curSet = new Set(r.currentIds || []);
      const deps = item.prereqs
        .filter((pId) => curSet.has(pId))
        .map((pId) => ELECTRICA_ITEM_MAP[pId]?.name)
        .filter(Boolean);

      applicants.push({
        cedula: r.estudiante.cedula,
        nombre: r.estudiante.nombre,
        semestre: r.estudiante.semestre,
        correo: r.estudiante.correo,
        telefono: r.estudiante.telefono,
        ucAprobadas: r.avance.ucAprobadas || 0,
        isFirm: deps.length === 0,
        condicion:
          deps.length > 0 ? `Condicional (${deps.join(", ")})` : "En Firme",
      });
    }

    applicants.sort((a, b) => b.ucAprobadas - a.ucAprobadas);
    return { item, applicants };
  }, [selectedRosterItemId, records]);

  // Selected student modal record
  const selectedStudent = useMemo(
    () =>
      selectedStudentCedula
        ? records.find((r) => r.estudiante.cedula === selectedStudentCedula) || null
        : null,
    [selectedStudentCedula, records]
  );

  function handleExportAllCsv() {
    if (records.length === 0) return;
    const headers = [
      "Fecha_Registro",
      "Ultima_Actualizacion",
      "Cedula",
      "Nombre",
      "Semestre_Cursante",
      "Correo",
      "Telefono",
      "UC_Aprobadas",
      "Porcentaje_Avance",
      "UC_Cursando",
      "UC_Solicitadas",
      "Materias_Solicitadas_Proximo_Semestre",
      "Materias_Cursando_Actual",
      "Materias_Vistas",
    ];
    const rows = records.map((r) => [
      escapeCsvCell(r.timestamp),
      escapeCsvCell(r.updatedAt),
      escapeCsvCell(r.estudiante.cedula),
      escapeCsvCell(r.estudiante.nombre),
      escapeCsvCell(r.estudiante.semestre),
      escapeCsvCell(r.estudiante.correo),
      escapeCsvCell(r.estudiante.telefono),
      r.avance.ucAprobadas,
      r.avance.porcentajeConsolidado,
      r.avance.ucCursando,
      r.avance.ucSolicitadas,
      escapeCsvCell(r.materiasSolicitadasProximoSemestre.join("; ")),
      escapeCsvCell(r.materiasCursando.join("; ")),
      escapeCsvCell(r.materiasVistas.join("; ")),
    ]);
    const csv = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    downloadCsv(
      csv,
      `censo_ingenieria_electrica_ula_${new Date().toISOString().slice(0, 10)}.csv`
    );
  }

  function handleExportRosterCsv() {
    if (!rosterModalData || rosterModalData.applicants.length === 0) return;
    const headers = [
      "Cedula",
      "Nombre",
      "Semestre",
      "UC_Aprobadas",
      "Condicion_Prelacion",
      "Correo",
      "Telefono",
    ];
    const rows = rosterModalData.applicants.map((a) => [
      escapeCsvCell(a.cedula),
      escapeCsvCell(a.nombre),
      escapeCsvCell(a.semestre),
      a.ucAprobadas,
      escapeCsvCell(a.condicion),
      escapeCsvCell(a.correo),
      escapeCsvCell(a.telefono),
    ]);
    const csv = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    downloadCsv(csv, `nomina_${rosterModalData.item.id}.csv`);
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Header Control Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-md border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
              <Database className="h-3.5 w-3.5" />
              Base de Datos SQLite Activa
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Escuela de Ingeniería Eléctrica (EIE)
            </span>
          </div>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight text-[#001A4D]">
            Resultados del Censo de Intención de Materias y Expedientes
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Consulta en tiempo real la demanda de asignaturas obligatorias y electivas,
            revisa expedientes individuales y exporta nóminas a CSV/Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAllowEdit}
            disabled={togglingEdit}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-bold transition-colors disabled:opacity-60 ${
              allowEdit
                ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
            }`}
            title="Habilitar o bloquear que los estudiantes modifiquen una planificación ya enviada ingresando su cédula"
          >
            {allowEdit ? (
              <LockOpen className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-amber-600" />
            )}
            <span>
              {togglingEdit
                ? "Guardando..."
                : allowEdit
                  ? "Edición Estudiantil: Habilitada"
                  : "Edición Estudiantil: Bloqueada"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-[#0039A6] hover:text-[#0039A6] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Actualizando..." : "Actualizar Datos"}
          </button>

          <button
            type="button"
            onClick={handleExportAllCsv}
            disabled={records.length === 0}
            className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Exportar CSV / Excel
          </button>

          <Link
            href="/escuelas/electrica/censo"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#0039A6] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#002B7F]"
          >
            Ver Formulario Público
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {errorMessage}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Estudiantes Censados
            </p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#001A4D]">
              {kpis.total}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
              Registros únicos por cédula
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-50 text-[#0039A6]">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Promedio Avance Carrera
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold text-emerald-600">
                {kpis.avgPct}%
              </span>
              <span className="font-mono text-xs font-bold text-slate-500">
                ({kpis.avgUC} U.C.)
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Sobre 50 asignaturas regulares
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Solicitudes Próx. Semestre
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold text-violet-700">
                {kpis.totalRequests}
              </span>
              <span className="text-xs font-bold text-slate-500">cupos</span>
            </div>
            <p className="mt-0.5 text-[11px] font-semibold text-violet-700">
              Prom: {kpis.avgRequests} mat. / alumno
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-violet-50 text-violet-700">
            <BarChart3 className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Etapa Final / Grado
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <div>
                <span className="font-mono text-2xl font-extrabold text-amber-600">
                  {kpis.thesisNext}
                </span>
                <span className="ml-1 text-[11px] font-semibold text-slate-500">
                  T. Grado
                </span>
              </div>
              <span className="text-slate-300">•</span>
              <div>
                <span className="font-mono text-2xl font-extrabold text-blue-600">
                  {kpis.servComNext}
                </span>
                <span className="ml-1 text-[11px] font-semibold text-slate-500">
                  Serv. Com.
                </span>
              </div>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Solicitando para próx. semestre
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-amber-50 text-amber-600">
            <GraduationCap className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-slate-200 bg-white p-2">
        <button
          type="button"
          onClick={() => setSubTab("demand")}
          className={`rounded-sm px-4 py-2 text-xs font-extrabold transition-colors ${
            subTab === "demand"
              ? "bg-[#001A4D] text-white"
              : "text-slate-600 hover:bg-slate-100 hover:text-[#001A4D]"
          }`}
        >
          Demanda de Materias y Electivas
        </button>
        <button
          type="button"
          onClick={() => setSubTab("students")}
          className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs font-extrabold transition-colors ${
            subTab === "students"
              ? "bg-[#001A4D] text-white"
              : "text-slate-600 hover:bg-slate-100 hover:text-[#001A4D]"
          }`}
        >
          Expedientes de Alumnos
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
              subTab === "students"
                ? "bg-white/20 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {records.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab("analytics")}
          className={`rounded-sm px-4 py-2 text-xs font-extrabold transition-colors ${
            subTab === "analytics"
              ? "bg-[#001A4D] text-white"
              : "text-slate-600 hover:bg-slate-100 hover:text-[#001A4D]"
          }`}
        >
          Estadísticas por Semestre y Avance
        </button>
      </div>

      {/* ==================== SUBTAB 1: DEMAND ==================== */}
      {subTab === "demand" && (
        <div className="space-y-6">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={demandSearch}
                  onChange={(e) => setDemandSearch(e.target.value)}
                  placeholder="Buscar asignatura..."
                  className="w-60 rounded-sm border border-slate-300 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-[#0039A6] focus:outline-none"
                />
              </div>

              <select
                value={demandSemFilter}
                onChange={(e) => setDemandSemFilter(e.target.value)}
                className="rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#0039A6] focus:outline-none"
              >
                <option value="all">Todos los Semestres (I al X)</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => (
                  <option key={s} value={String(s)}>
                    Semestre {ROMAN_NUMERALS[s]}
                  </option>
                ))}
              </select>

              <select
                value={demandSort}
                onChange={(e) => setDemandSort(e.target.value as DemandSort)}
                className="rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#0039A6] focus:outline-none"
              >
                <option value="most_requested">
                  Ordenar por: Mayor Demanda (Próx. Semestre)
                </option>
                <option value="most_current">
                  Ordenar por: Más Cursadas Actualmente
                </option>
                <option value="semester">
                  Ordenar por: Orden de Semestre (I → X)
                </option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-sm bg-emerald-500" />
                <strong>En Firme:</strong> Prelación aprobada
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-sm bg-blue-500" />
                <strong>Condicional:</strong> Prelación en curso
              </span>
            </div>
          </div>

          {/* Obligatory Courses Table */}
          <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
            <div className="bg-[#001A4D] px-5 py-4 text-white">
              <h3 className="text-sm font-extrabold sm:text-base">
                Ranking de Demanda — Asignaturas Obligatorias (Próximo Semestre)
              </h3>
              <p className="mt-0.5 text-xs text-blue-200/80">
                Haz clic en &ldquo;Ver Alumnos&rdquo; en cualquier materia para consultar y
                descargar la nómina nominal de solicitantes.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-[11px] uppercase tracking-wider text-slate-600">
                    <th className="px-4 py-3">Asignatura</th>
                    <th className="px-3 py-3 text-center">Sem.</th>
                    <th className="px-3 py-3 text-center">U.C.</th>
                    <th className="w-64 px-4 py-3">Demanda Próximo Semestre</th>
                    <th className="px-3 py-3 text-center">En Firme</th>
                    <th className="px-3 py-3 text-center">Condicional</th>
                    <th className="px-3 py-3 text-center">Cursando Hoy</th>
                    <th className="px-3 py-3 text-center">Ya Aprobaron</th>
                    <th className="px-4 py-3 text-right">Nómina</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {records.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        Aún no hay estudiantes registrados en el Censo de Ingeniería
                        Eléctrica. Cuando los alumnos envíen su proyección desde{" "}
                        <Link
                          href="/escuelas/electrica/censo"
                          className="font-bold text-[#0039A6] underline"
                        >
                          /escuelas/electrica/censo
                        </Link>
                        , los resultados aparecerán aquí automáticamente.
                      </td>
                    </tr>
                  ) : (
                    obligatoryRows.map((c) => {
                      const st = c.stats;
                      const barWidth = Math.round(
                        (st.requestedTotal / maxObligatoryDemand) * 100
                      );
                      const firmRatio =
                        st.requestedTotal > 0
                          ? Math.round((st.requestedFirm / st.requestedTotal) * 100)
                          : 0;

                      return (
                        <tr key={c.id} className="transition-colors hover:bg-slate-50">
                          <td className="px-4 py-3 font-extrabold uppercase text-slate-900">
                            {c.name}
                          </td>
                          <td className="px-3 py-3 text-center font-bold text-slate-600">
                            Sem. {ROMAN_NUMERALS[c.semester]}
                          </td>
                          <td className="px-3 py-3 text-center font-mono font-bold text-slate-700">
                            {c.uc}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 text-right font-mono text-sm font-extrabold text-violet-700">
                                {st.requestedTotal}
                              </span>
                              <div className="flex h-3 flex-1 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                                <div
                                  className="h-full bg-emerald-500"
                                  style={{ width: `${(barWidth * firmRatio) / 100}%` }}
                                  title="En Firme"
                                />
                                <div
                                  className="h-full bg-blue-500"
                                  style={{
                                    width: `${(barWidth * (100 - firmRatio)) / 100}%`,
                                  }}
                                  title="Condicional"
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span
                              className={`rounded px-2 py-0.5 font-mono font-bold ${
                                st.requestedFirm > 0
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "text-slate-400"
                              }`}
                            >
                              {st.requestedFirm}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span
                              className={`rounded px-2 py-0.5 font-mono font-bold ${
                                st.requestedConditional > 0
                                  ? "bg-blue-100 text-blue-800"
                                  : "text-slate-400"
                              }`}
                            >
                              {st.requestedConditional}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center font-mono font-bold text-blue-700">
                            {st.currentCount}
                          </td>
                          <td className="px-3 py-3 text-center font-mono font-semibold text-slate-500">
                            {st.approvedCount}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedRosterItemId(c.id)}
                              className="rounded-sm bg-[#EBF2FF] px-2.5 py-1 text-[11px] font-bold text-[#0039A6] transition-colors hover:bg-[#0039A6] hover:text-white"
                            >
                              Ver Alumnos →
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Electives Demand by Department */}
          <div className="space-y-3">
            <div>
              <h3 className="text-base font-extrabold text-[#001A4D]">
                Demanda de Asignaturas Electivas por Departamento (4 U.C.)
              </h3>
              <p className="text-xs text-slate-600">
                Cantidad de estudiantes que solicitan cada electiva para el próximo semestre.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {ELECTRICA_ELECTIVE_DEPARTMENTS.map((deptName) => {
                const list = ELECTRICA_ELECTIVES.filter(
                  (e) => e.department === deptName
                )
                  .map((e) => ({ ...e, stats: itemStatsMap[e.id] }))
                  .sort((a, b) => b.stats.requestedTotal - a.stats.requestedTotal);

                const totalDeptRequests = list.reduce(
                  (acc, e) => acc + e.stats.requestedTotal,
                  0
                );

                return (
                  <div
                    key={deptName}
                    className="flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="flex items-center justify-between bg-[#001A4D] px-4 py-3 text-white">
                      <span className="text-xs font-extrabold uppercase tracking-wider">
                        {deptName}
                      </span>
                      <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                        {totalDeptRequests} sol.
                      </span>
                    </div>
                    <div className="flex-1 divide-y divide-slate-100 p-4">
                      {list.map((elec) => {
                        const st = elec.stats;
                        return (
                          <div
                            key={elec.id}
                            className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                          >
                            <div>
                              <div className="text-xs font-extrabold text-slate-900">
                                {elec.name}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                En firme:{" "}
                                <strong className="text-emerald-700">
                                  {st.requestedFirm}
                                </strong>{" "}
                                • Condicional:{" "}
                                <strong className="text-blue-700">
                                  {st.requestedConditional}
                                </strong>{" "}
                                • En curso: {st.currentCount}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span
                                className={`rounded px-2.5 py-1 font-mono text-xs font-extrabold ${
                                  st.requestedTotal > 0
                                    ? "bg-violet-100 text-violet-900"
                                    : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                {st.requestedTotal} sol.
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedRosterItemId(elec.id)}
                                className="px-1.5 py-1 text-[11px] font-bold text-[#0039A6] hover:underline"
                              >
                                Ver
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SUBTAB 2: STUDENTS ==================== */}
      {subTab === "students" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Buscar por Cédula (V0...), Nombre o Correo..."
                  className="w-72 rounded-sm border border-slate-300 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-[#0039A6] focus:outline-none sm:w-80"
                />
              </div>

              <select
                value={studentSemFilter}
                onChange={(e) => setStudentSemFilter(e.target.value)}
                className="rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#0039A6] focus:outline-none"
              >
                <option value="all">Todos los Semestres Cursantes</option>
                {VALID_SEMESTERS.map((sem) => (
                  <option key={sem} value={sem}>
                    Semestre {sem}
                  </option>
                ))}
              </select>
            </div>

            <span className="font-mono text-xs font-bold text-slate-600">
              {filteredStudents.length} de {records.length} alumnos mostrados
            </span>
          </div>

          <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#001A4D] text-[11px] uppercase tracking-wider text-white">
                    <th className="px-4 py-3.5">Cédula</th>
                    <th className="px-4 py-3.5">Nombre y Apellido</th>
                    <th className="px-3 py-3.5 text-center">Sem. Actual</th>
                    <th className="px-4 py-3.5">Contacto</th>
                    <th className="px-3 py-3.5 text-center">Avance (Aprob.)</th>
                    <th className="px-3 py-3.5 text-center">Cursando</th>
                    <th className="px-3 py-3.5 text-center">Solicita Próx. Sem.</th>
                    <th className="px-4 py-3.5 text-right">Expediente</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        No se encontraron expedientes con los filtros actuales.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((r) => (
                      <tr
                        key={r.estudiante.cedula}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-mono font-extrabold text-[#0039A6]">
                          {r.estudiante.cedula}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900">
                          {r.estudiante.nombre}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-800">
                            Sem. {r.estudiante.semestre}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-slate-600">
                          <div>{r.estudiante.correo}</div>
                          <div className="font-mono text-slate-500">
                            {r.estudiante.telefono}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <div className="font-mono font-extrabold text-emerald-700">
                            {r.avance.porcentajeConsolidado}%
                          </div>
                          <div className="font-mono text-[10px] text-slate-500">
                            {r.avance.ucAprobadas} U.C. (
                            {r.avance.materiasRegularesAprobadas}/50)
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="font-mono font-bold text-blue-700">
                            {r.currentIds.length} mat.
                          </span>
                          <div className="font-mono text-[10px] text-slate-500">
                            {r.avance.ucCursando} U.C.
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className="rounded bg-violet-100 px-2.5 py-0.5 font-mono font-extrabold text-violet-900">
                            {r.nextIds.length} mat.
                          </span>
                          <div className="font-mono text-[10px] font-semibold text-violet-700">
                            {r.avance.ucSolicitadas} U.C.
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedStudentCedula(r.estudiante.cedula)
                              }
                              className="rounded-sm bg-[#001A4D] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#0039A6]"
                            >
                              Ver Expediente
                            </button>
                            <button
                              type="button"
                              disabled={deletingCedula === r.estudiante.cedula}
                              onClick={() =>
                                handleDeleteStudent(
                                  r.estudiante.cedula,
                                  r.estudiante.nombre
                                )
                              }
                              title="Eliminar expediente de SQLite"
                              className="rounded-sm border border-slate-200 p-1.5 text-slate-500 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SUBTAB 3: ANALYTICS ==================== */}
      {subTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Semester distribution */}
            <div className="space-y-4 rounded-md border border-slate-200 bg-white p-6 shadow-sm">
              <div>
                <h3 className="text-base font-extrabold text-[#001A4D]">
                  Población Estudiantil por Semestre Cursante (I al X)
                </h3>
                <p className="text-xs text-slate-500">
                  Cantidad de estudiantes registrados según su semestre de ubicación actual.
                </p>
              </div>
              <div className="space-y-2.5">
                {VALID_SEMESTERS.map((roman) => {
                  const count = analyticsData.semCounts[roman] || 0;
                  const pct = Math.round((count / analyticsData.maxSem) * 100);
                  return (
                    <div key={roman} className="flex items-center gap-3 text-xs">
                      <span className="w-20 font-extrabold text-slate-700">
                        Semestre {roman}
                      </span>
                      <div className="h-4 flex-1 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#0039A6] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-20 text-right font-mono font-extrabold text-slate-900">
                        {count} alum.
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Progress brackets */}
            <div className="space-y-4 rounded-md border border-slate-200 bg-white p-6 shadow-sm">
              <div>
                <h3 className="text-base font-extrabold text-[#001A4D]">
                  Distribución por Porcentaje de Avance Consolidado
                </h3>
                <p className="text-xs text-slate-500">
                  Agrupación de alumnos según las materias ya aprobadas del pensum.
                </p>
              </div>
              <div className="space-y-3">
                {analyticsData.brackets.map((b) => {
                  const pct =
                    records.length > 0
                      ? Math.round((b.count / records.length) * 100)
                      : 0;
                  return (
                    <div
                      key={b.label}
                      className="space-y-1.5 rounded-md border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">{b.label}</span>
                        <span className="font-mono font-extrabold text-slate-900">
                          {b.count} alumnos ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div className={`h-full ${b.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Top 10 Currently Enrolled */}
          <div className="space-y-4 rounded-md border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <h3 className="text-base font-extrabold text-[#001A4D]">
                Top 10 Asignaturas con Mayor Matrícula en Curso Actual
              </h3>
              <p className="text-xs text-slate-500">
                Asignaturas donde se concentra la mayor cantidad de estudiantes cursando
                actualmente.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {analyticsData.topCurrent.map((c, idx) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 font-mono text-xs font-extrabold text-blue-800">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-xs font-extrabold uppercase text-slate-900">
                        {c.name}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Semestre {ROMAN_NUMERALS[c.semester]} • {c.uc} U.C.
                      </div>
                    </div>
                  </div>
                  <span className="rounded bg-blue-100 px-2.5 py-1 font-mono text-xs font-extrabold text-blue-900">
                    {c.stats.currentCount} cursando hoy
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 1: COURSE ROSTER ==================== */}
      {rosterModalData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between bg-[#001A4D] px-6 py-4 text-white">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-300">
                  Listado Nominal de Solicitudes ({rosterModalData.applicants.length})
                </span>
                <h3 className="text-base font-extrabold">
                  {rosterModalData.item.name}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {rosterModalData.applicants.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportRosterCsv}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Exportar Nómina CSV
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedRosterItemId(null)}
                  className="rounded-sm bg-white/10 p-1.5 text-blue-100 hover:bg-white/20"
                  aria-label="Cerrar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {rosterModalData.applicants.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  Ningún estudiante registrado ha solicitado esta asignatura para el
                  próximo semestre aún.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-md border border-slate-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-100 text-[10px] uppercase text-slate-700">
                        <th className="px-3 py-2.5">#</th>
                        <th className="px-3 py-2.5">Cédula</th>
                        <th className="px-3 py-2.5">Estudiante</th>
                        <th className="px-3 py-2.5 text-center">Sem.</th>
                        <th className="px-3 py-2.5 text-center">U.C. Aprob.</th>
                        <th className="px-3 py-2.5">Condición</th>
                        <th className="px-3 py-2.5">Teléfono</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {rosterModalData.applicants.map((a, idx) => (
                        <tr key={a.cedula} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-mono text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="px-3 py-2 font-mono font-extrabold text-[#0039A6]">
                            {a.cedula}
                          </td>
                          <td className="px-3 py-2 font-bold text-slate-900">
                            {a.nombre}
                          </td>
                          <td className="px-3 py-2 text-center">{a.semestre}</td>
                          <td className="px-3 py-2 text-center font-mono font-bold">
                            {a.ucAprobadas}
                          </td>
                          <td className="px-3 py-2">
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                a.isFirm
                                  ? "bg-emerald-100 text-emerald-900"
                                  : "bg-blue-100 text-blue-900"
                              }`}
                            >
                              {a.condicion}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-mono text-slate-600">
                            {a.telefono}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 2: STUDENT EXPEDIENTE ==================== */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between bg-[#001A4D] px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="rounded bg-white/15 px-2.5 py-1 font-mono text-xs font-extrabold text-blue-200">
                  {selectedStudent.estudiante.cedula}
                </span>
                <h3 className="text-base font-extrabold">
                  {selectedStudent.estudiante.nombre}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-[#0039A6] px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-600"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Imprimir
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStudentCedula(null)}
                  className="rounded-sm bg-white/10 p-1.5 text-blue-100 hover:bg-white/20"
                  aria-label="Cerrar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {/* Contact */}
              <div className="grid grid-cols-1 gap-4 rounded-md border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <span className="block text-[10px] font-bold uppercase text-slate-400">
                    Estudiante
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {selectedStudent.estudiante.nombre}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-slate-400">
                    Cédula / Semestre
                  </span>
                  <span className="font-mono text-sm font-extrabold text-[#0039A6]">
                    {selectedStudent.estudiante.cedula}
                  </span>
                  <span className="ml-1 text-xs font-bold text-slate-700">
                    (Sem. {selectedStudent.estudiante.semestre})
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-slate-400">
                    Correo Electrónico
                  </span>
                  <a
                    href={`mailto:${selectedStudent.estudiante.correo}`}
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    {selectedStudent.estudiante.correo}
                  </a>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-slate-400">
                    Teléfono / WhatsApp
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {selectedStudent.estudiante.telefono}
                  </span>
                </div>
              </div>

              {/* UC Summary */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3.5">
                  <span className="text-[10px] font-extrabold uppercase text-emerald-800">
                    Vistas / Aprobadas
                  </span>
                  <div className="font-mono text-xl font-extrabold text-emerald-900">
                    {selectedStudent.avance.ucAprobadas} U.C. (
                    {selectedStudent.avance.porcentajeConsolidado}%)
                  </div>
                </div>
                <div className="rounded-md border border-blue-200 bg-blue-50 p-3.5">
                  <span className="text-[10px] font-extrabold uppercase text-blue-800">
                    Cursando Actual
                  </span>
                  <div className="font-mono text-xl font-extrabold text-blue-900">
                    +{selectedStudent.avance.ucCursando} U.C. (
                    {selectedStudent.currentIds.length} mat.)
                  </div>
                </div>
                <div className="rounded-md border border-violet-200 bg-violet-50 p-3.5">
                  <span className="text-[10px] font-extrabold uppercase text-violet-800">
                    Solicitadas Próx. Sem.
                  </span>
                  <div className="font-mono text-xl font-extrabold text-violet-900">
                    +{selectedStudent.avance.ucSolicitadas} U.C. (
                    {selectedStudent.nextIds.length} mat.)
                  </div>
                </div>
              </div>

              {/* Requested & Current */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-900">
                    Asignaturas Solicitadas Próximo Semestre (
                    {selectedStudent.nextIds.length})
                  </h4>
                  <div className="divide-y divide-slate-200 rounded-md border border-slate-200">
                    {selectedStudent.nextIds.length === 0 ? (
                      <p className="p-3 text-xs italic text-slate-500">
                        Sin asignaturas solicitadas.
                      </p>
                    ) : (
                      selectedStudent.nextIds.map((id) => {
                        const item = ELECTRICA_ITEM_MAP[id];
                        if (!item) return null;
                        const curSet = new Set(selectedStudent.currentIds);
                        const cond = item.prereqs.some((pId) => curSet.has(pId));
                        return (
                          <div
                            key={id}
                            className="flex items-center justify-between p-2.5 text-xs"
                          >
                            <div>
                              <div className="font-extrabold uppercase text-slate-900">
                                {item.name}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                {item.semester !== undefined
                                  ? `Semestre ${ROMAN_NUMERALS[item.semester]}`
                                  : `Electiva · ${item.department}`}{" "}
                                • {item.uc} U.C.
                              </div>
                            </div>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                cond
                                  ? "bg-blue-100 text-blue-900"
                                  : "bg-emerald-100 text-emerald-900"
                              }`}
                            >
                              {cond ? "Condicional" : "✓ En Firme"}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-900">
                    Asignaturas Cursando Actualmente (
                    {selectedStudent.currentIds.length})
                  </h4>
                  <div className="divide-y divide-slate-200 rounded-md border border-slate-200">
                    {selectedStudent.currentIds.length === 0 ? (
                      <p className="p-3 text-xs italic text-slate-500">
                        Sin asignaturas en curso registradas.
                      </p>
                    ) : (
                      selectedStudent.currentIds.map((id) => {
                        const item = ELECTRICA_ITEM_MAP[id];
                        if (!item) return null;
                        return (
                          <div
                            key={id}
                            className="flex items-center justify-between p-2.5 text-xs"
                          >
                            <div>
                              <div className="font-bold uppercase text-slate-900">
                                {item.name}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                {item.semester !== undefined
                                  ? `Semestre ${ROMAN_NUMERALS[item.semester]}`
                                  : `Electiva · ${item.department}`}
                              </div>
                            </div>
                            <span className="font-mono font-extrabold text-blue-700">
                              {item.uc} U.C.
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Approved Courses */}
              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                  Materias Ya Vistas / Aprobadas ({selectedStudent.approvedIds.length})
                </h4>
                {selectedStudent.approvedIds.length === 0 ? (
                  <p className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs italic text-slate-500">
                    Sin asignaturas aprobadas registradas.
                  </p>
                ) : (
                  <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto rounded-md border border-slate-200 bg-emerald-50/30 p-3">
                    {selectedStudent.approvedIds.map((id) => {
                      const item = ELECTRICA_ITEM_MAP[id];
                      if (!item) return null;
                      return (
                        <span
                          key={id}
                          className="rounded border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-800"
                        >
                          <strong>
                            {item.semester !== undefined
                              ? ROMAN_NUMERALS[item.semester]
                              : "Electiva"}
                            :
                          </strong>{" "}
                          {item.name} ({item.uc} UC)
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
