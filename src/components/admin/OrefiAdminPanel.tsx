"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  LayoutGrid,
  Pencil,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  buildOfficialMilestonesTemplate,
  formatDateVE,
} from "@/lib/horarios-catalog";
import type {
  AcademicPeriodOut,
  PeriodMilestoneOut,
  PeriodStatus,
  SchoolMonitorOut,
} from "@/lib/horarios-db";

interface OrefiAdminPanelProps {
  initialPeriods: AcademicPeriodOut[];
  onPeriodsChange: (periods: AcademicPeriodOut[]) => void;
  onManageSchool: (schoolId: string, periodCode: string) => void;
}

export function OrefiAdminPanel({
  initialPeriods,
  onPeriodsChange,
  onManageSchool,
}: OrefiAdminPanelProps) {
  const [subTab, setSubTab] = useState<"periods" | "monitor">("periods");
  const [periods, setPeriods] = useState<AcademicPeriodOut[]>(initialPeriods);
  const [monitorPeriod, setMonitorPeriod] = useState<string>(
    initialPeriods.find((p) => p.status === "active")?.code ||
      initialPeriods[0]?.code ||
      "A-2026"
  );
  const [monitorItems, setMonitorItems] = useState<SchoolMonitorOut[]>([]);
  const [loadingMonitor, setLoadingMonitor] = useState<boolean>(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Period create/edit modal
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [pCode, setPCode] = useState<string>("");
  const [pName, setPName] = useState<string>("");
  const [pStatus, setPStatus] = useState<PeriodStatus>("planning");
  const [pPlanStart, setPPlanStart] = useState<string>("");
  const [pPlanEnd, setPPlanEnd] = useState<string>("");
  const [pClassStart, setPClassStart] = useState<string>("");
  const [pClassEnd, setPClassEnd] = useState<string>("");
  const [pMilestones, setPMilestones] = useState<PeriodMilestoneOut[]>([]);
  const [savingPeriod, setSavingPeriod] = useState<boolean>(false);

  const refreshPeriods = useCallback(async () => {
    const res = await fetch("/api/horarios/periods", { cache: "no-store" });
    if (res.ok) {
      const list = (await res.json()) as AcademicPeriodOut[];
      setPeriods(list);
      onPeriodsChange(list);
    }
  }, [onPeriodsChange]);

  const loadMonitor = useCallback(async (code: string) => {
    if (!code) return;
    setLoadingMonitor(true);
    try {
      const res = await fetch(
        `/api/horarios/orefi/monitor/${encodeURIComponent(code)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = (await res.json()) as SchoolMonitorOut[];
        setMonitorItems(data);
      }
    } finally {
      setLoadingMonitor(false);
    }
  }, []);

  useEffect(() => {
    if (subTab === "monitor" && monitorPeriod) {
      void loadMonitor(monitorPeriod);
    }
  }, [subTab, monitorPeriod, loadMonitor]);

  function openCreatePeriod() {
    setEditingCode(null);
    setPCode("");
    setPName("");
    setPStatus("planning");
    setPPlanStart("");
    setPPlanEnd("");
    setPClassStart("");
    setPClassEnd("");
    setPMilestones([]);
    setModalOpen(true);
  }

  function openEditPeriod(period: AcademicPeriodOut) {
    setEditingCode(period.code);
    setPCode(period.code);
    setPName(period.name);
    setPStatus(period.status);
    setPPlanStart(period.planningStart);
    setPPlanEnd(period.planningEnd);
    setPClassStart(period.classesStart);
    setPClassEnd(period.classesEnd);
    setPMilestones(period.milestones.map((m) => ({ ...m })));
    setModalOpen(true);
  }

  async function handleSavePeriod(e: React.FormEvent) {
    e.preventDefault();
    setSavingPeriod(true);
    setFeedback(null);

    const payload = {
      code: pCode.trim().toUpperCase(),
      name: pName.trim() || `Período Lectivo ${pCode.trim().toUpperCase()}`,
      status: pStatus,
      planningStart: pPlanStart,
      planningEnd: pPlanEnd,
      classesStart: pClassStart,
      classesEnd: pClassEnd,
      milestones: pMilestones.filter((m) => m.desc.trim().length > 0),
    };

    try {
      const res = await fetch(
        editingCode
          ? `/api/horarios/orefi/periods/${encodeURIComponent(editingCode)}`
          : "/api/horarios/orefi/periods",
        {
          method: editingCode ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { detail?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.detail || "No se pudo guardar el período.",
        });
        return;
      }
      setModalOpen(false);
      await refreshPeriods();
      setFeedback({
        type: "success",
        text: editingCode
          ? `Período ${editingCode} actualizado en SQLite.`
          : `Período ${payload.code} creado correctamente.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Error de conexión al guardar período." });
    } finally {
      setSavingPeriod(false);
    }
  }

  async function handleQuickStatus(code: string, status: PeriodStatus) {
    setFeedback(null);
    const res = await fetch(
      `/api/horarios/orefi/periods/${encodeURIComponent(code)}/status`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );
    if (!res.ok) {
      setFeedback({ type: "error", text: "No se pudo cambiar el estado del período." });
      return;
    }
    await refreshPeriods();
    setFeedback({
      type: "success",
      text: `Estado del período ${code} actualizado.`,
    });
  }

  async function handleDeletePeriod(code: string) {
    if (
      !window.confirm(
        `¿Eliminar el período ${code} y todas las materias cargadas en él?`
      )
    ) {
      return;
    }
    setFeedback(null);
    const res = await fetch(
      `/api/horarios/orefi/periods/${encodeURIComponent(code)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { detail?: string };
      setFeedback({
        type: "error",
        text: data.detail || "No se pudo eliminar el período.",
      });
      return;
    }
    await refreshPeriods();
    setFeedback({ type: "success", text: `Período ${code} eliminado.` });
  }

  async function handleDownloadBackup() {
    const res = await fetch("/api/horarios/orefi/backup", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `OREFI_SQLite_Respaldo_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab("periods")}
            className={`inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-extrabold transition-colors ${
              subTab === "periods"
                ? "bg-[#001A4D] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Períodos y Programación ({periods.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("monitor")}
            className={`inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-xs font-extrabold transition-colors ${
              subTab === "monitor"
                ? "bg-[#001A4D] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Monitoreo 7 Escuelas
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {subTab === "periods" && (
            <button
              type="button"
              onClick={openCreatePeriod}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#0039A6] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#002B7F]"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo Período Lectivo
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleDownloadBackup()}
            className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#0039A6] hover:text-[#0039A6]"
          >
            <Download className="h-3.5 w-3.5" />
            Respaldo JSON
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between rounded-sm border px-4 py-3 text-xs font-semibold ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="underline"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* SUBTAB 1: PERIODS */}
      {subTab === "periods" && (
        <div className="grid gap-5 md:grid-cols-2">
          {periods.map((p) => (
            <div
              key={p.code}
              className="flex flex-col justify-between overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm"
            >
              <div className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-extrabold text-[#001A4D]">
                        {p.code}
                      </span>
                      <span
                        className={`rounded-sm px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          p.status === "planning"
                            ? "bg-blue-100 text-blue-800"
                            : p.status === "active"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {p.status === "planning"
                          ? "Carga Abierta"
                          : p.status === "active"
                            ? "Vigente"
                            : "Cerrado"}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-800">
                      {p.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditPeriod(p)}
                      className="rounded p-1.5 text-slate-500 hover:bg-blue-50 hover:text-[#0039A6]"
                      title="Editar período e hitos"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeletePeriod(p.code)}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Eliminar período"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-sm border border-slate-100 bg-slate-50 p-2.5">
                    <span className="block text-[10px] font-bold uppercase text-slate-400">
                      Planificación
                    </span>
                    <span className="font-semibold text-slate-700">
                      {formatDateVE(p.planningStart)} → {formatDateVE(p.planningEnd)}
                    </span>
                  </div>
                  <div className="rounded-sm border border-slate-100 bg-slate-50 p-2.5">
                    <span className="block text-[10px] font-bold uppercase text-slate-400">
                      Clases
                    </span>
                    <span className="font-semibold text-slate-700">
                      {formatDateVE(p.classesStart)} → {formatDateVE(p.classesEnd)}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-500">
                  <strong>{p.milestones.length}</strong> hitos en la programación
                  académica OREFI.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleQuickStatus(p.code, "planning")}
                    className={`rounded px-2.5 py-1 font-bold transition-colors ${
                      p.status === "planning"
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-blue-50"
                    }`}
                  >
                    Abrir Carga
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleQuickStatus(p.code, "active")}
                    className={`rounded px-2.5 py-1 font-bold transition-colors ${
                      p.status === "active"
                        ? "bg-emerald-600 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
                    }`}
                  >
                    Activar
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleQuickStatus(p.code, "closed")}
                    className={`rounded px-2.5 py-1 font-bold transition-colors ${
                      p.status === "closed"
                        ? "bg-slate-700 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 2: MONITOR 7 SCHOOLS */}
      {subTab === "monitor" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Período a monitorear:
              </label>
              <select
                value={monitorPeriod}
                onChange={(e) => setMonitorPeriod(e.target.value)}
                className="rounded-sm border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900"
              >
                {periods.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => void loadMonitor(monitorPeriod)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#0039A6] hover:text-[#0039A6]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingMonitor ? "animate-spin" : ""}`}
              />
              Actualizar
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {monitorItems.map((sc) => (
              <div
                key={sc.schoolId}
                className="flex flex-col justify-between gap-4 rounded-md border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#001A4D]">
                        {sc.schoolName}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {sc.activeSecretaries > 0
                          ? `${sc.activeSecretaries} admin(s) asignado(s)`
                          : "Gestionada por Super Admin"}
                      </p>
                    </div>
                    {sc.criticalCollisions > 0 ? (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                        {sc.criticalCollisions} choque(s)
                      </span>
                    ) : sc.totalCourses > 0 ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Sin choques
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                        Sin oferta
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-sm border border-slate-100 bg-slate-50 p-2.5">
                      <div className="font-mono text-lg font-extrabold text-[#0039A6]">
                        {sc.totalCourses}
                      </div>
                      <div className="text-[10px] font-bold uppercase text-slate-500">
                        Materias
                      </div>
                    </div>
                    <div className="rounded-sm border border-slate-100 bg-slate-50 p-2.5">
                      <div className="font-mono text-lg font-extrabold text-slate-700">
                        {sc.activeSemesters}/{sc.semestersCount}
                      </div>
                      <div className="text-[10px] font-bold uppercase text-slate-500">
                        Semestres
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => onManageSchool(sc.schoolId, monitorPeriod)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-[#0039A6] py-2 text-xs font-bold text-white hover:bg-[#002B7F]"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Gestionar
                  </button>
                  <Link
                    href={
                      sc.schoolId === "basica"
                        ? `/planificador?school=basica&period=${encodeURIComponent(
                            monitorPeriod
                          )}`
                        : `/escuelas/${sc.schoolId}#planificador-horarios`
                    }
                    target="_blank"
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-sm border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Vista Est.
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Period Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#001A4D] px-6 py-4 text-white">
              <h3 className="text-sm font-extrabold">
                {editingCode
                  ? `Editar Período Lectivo ${editingCode}`
                  : "Crear Nuevo Período Lectivo"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-blue-200 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSavePeriod}
              className="flex-1 space-y-4 overflow-y-auto p-6"
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600">
                    Código *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingCode)}
                    value={pCode}
                    onChange={(e) => setPCode(e.target.value.toUpperCase())}
                    placeholder="A-2027"
                    className="mt-1 w-full rounded-sm border border-slate-300 px-3 py-2 font-mono text-xs font-bold uppercase disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="Período Lectivo A-2027"
                    className="mt-1 w-full rounded-sm border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600">
                    Estado
                  </label>
                  <select
                    value={pStatus}
                    onChange={(e) => setPStatus(e.target.value as PeriodStatus)}
                    className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                  >
                    <option value="planning">Planificación (Carga Abierta)</option>
                    <option value="active">Vigente / En Curso</option>
                    <option value="closed">Cerrado (Solo Lectura)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500">
                    Inicio Planif.
                  </label>
                  <input
                    type="date"
                    value={pPlanStart}
                    onChange={(e) => setPPlanStart(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500">
                    Fin Planif.
                  </label>
                  <input
                    type="date"
                    value={pPlanEnd}
                    onChange={(e) => setPPlanEnd(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500">
                    Inicio Clases
                  </label>
                  <input
                    type="date"
                    value={pClassStart}
                    onChange={(e) => setPClassStart(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500">
                    Fin Clases
                  </label>
                  <input
                    type="date"
                    value={pClassEnd}
                    onChange={(e) => setPClassEnd(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-extrabold uppercase text-[#001A4D]">
                    Hitos de Programación Académica ({pMilestones.length})
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPMilestones(
                          buildOfficialMilestonesTemplate(pCode || "B-2026")
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-sm bg-[#EBF2FF] px-2.5 py-1 text-[11px] font-bold text-[#0039A6] hover:bg-blue-100"
                    >
                      <Sparkles className="h-3 w-3" />
                      Plantilla Oficial (19 hitos)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPMilestones((prev) => [
                          ...prev,
                          { desc: "", start: "", end: "", highlight: false },
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-sm border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                    >
                      <Plus className="h-3 w-3" />
                      Agregar hito
                    </button>
                  </div>
                </div>

                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {pMilestones.map((m, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 items-center gap-2 rounded-sm border border-slate-200 bg-slate-50 p-2"
                    >
                      <input
                        type="text"
                        value={m.desc}
                        onChange={(e) =>
                          setPMilestones((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, desc: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Descripción del hito..."
                        className="col-span-6 rounded-sm border border-slate-300 bg-white px-2 py-1 text-xs"
                      />
                      <input
                        type="date"
                        value={m.start}
                        onChange={(e) =>
                          setPMilestones((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, start: e.target.value } : item
                            )
                          )
                        }
                        className="col-span-2 rounded-sm border border-slate-300 bg-white px-1.5 py-1 text-[11px]"
                      />
                      <input
                        type="date"
                        value={m.end}
                        onChange={(e) =>
                          setPMilestones((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, end: e.target.value } : item
                            )
                          )
                        }
                        className="col-span-2 rounded-sm border border-slate-300 bg-white px-1.5 py-1 text-[11px]"
                      />
                      <label className="col-span-1 flex items-center justify-center gap-1 text-[10px]">
                        <input
                          type="checkbox"
                          checked={m.highlight}
                          onChange={(e) =>
                            setPMilestones((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, highlight: e.target.checked }
                                  : item
                              )
                            )
                          }
                          title="Destacar"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setPMilestones((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="col-span-1 flex justify-center text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-sm border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingPeriod}
                  className="rounded-sm bg-[#0039A6] px-5 py-2 text-xs font-bold text-white hover:bg-[#002B7F] disabled:opacity-60"
                >
                  {savingPeriod ? "Guardando..." : "Guardar Período"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
