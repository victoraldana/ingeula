"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  formatHourShort,
  PENSUM_SUGGESTIONS_BY_SCHOOL,
  SCHEDULE_DAYS,
  SCHEDULE_HOURS,
} from "@/lib/horarios-catalog";
import {
  computeSchoolAudit,
  evaluateCourseConflicts,
  SCHEDULE_ROMAN,
  type ScheduleBlock,
  type ScheduleCourseWithBlocks,
} from "@/lib/horarios-collisions";
import type {
  AcademicPeriodOut,
  ScheduleCourseOut,
  ScheduleResponseOut,
  ScheduleSchoolOut,
} from "@/lib/horarios-db";

interface ScheduleManagerAdminPanelProps {
  allowedSchools: ScheduleSchoolOut[];
  periods: AcademicPeriodOut[];
  isSuperAdmin: boolean;
  initialSchoolId?: string;
  initialPeriodCode?: string;
}

const BLOCK_PALETTE = [
  "bg-blue-50 border-blue-200 border-l-blue-600 text-blue-950",
  "bg-emerald-50 border-emerald-200 border-l-emerald-600 text-emerald-950",
  "bg-violet-50 border-violet-200 border-l-violet-600 text-violet-950",
  "bg-amber-50 border-amber-200 border-l-amber-600 text-amber-950",
  "bg-cyan-50 border-cyan-200 border-l-cyan-600 text-cyan-950",
  "bg-indigo-50 border-indigo-200 border-l-indigo-600 text-indigo-950",
  "bg-teal-50 border-teal-200 border-l-teal-600 text-teal-950",
  "bg-rose-50 border-rose-200 border-l-rose-600 text-rose-950",
];

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ScheduleManagerAdminPanel({
  allowedSchools,
  periods,
  isSuperAdmin,
  initialSchoolId,
  initialPeriodCode,
}: ScheduleManagerAdminPanelProps) {
  const defaultPeriod =
    initialPeriodCode ||
    periods.find((p) => p.status === "planning")?.code ||
    periods.find((p) => p.status === "active")?.code ||
    periods[0]?.code ||
    "A-2026";

  const [schoolId, setSchoolId] = useState<string>(
    initialSchoolId && allowedSchools.some((s) => s.id === initialSchoolId)
      ? initialSchoolId
      : allowedSchools[0]?.id || "electrica"
  );
  const [periodCode, setPeriodCode] = useState<string>(defaultPeriod);
  const [semesterNum, setSemesterNum] = useState<number>(1);

  const [schedule, setSchedule] = useState<ScheduleResponseOut | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Rules toggles
  const [strictMode, setStrictMode] = useState<boolean>(true);
  const [allowElectiveOverlap, setAllowElectiveOverlap] = useState<boolean>(true);

  // Course editor form
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [formSemester, setFormSemester] = useState<number>(1);
  const [formName, setFormName] = useState<string>("");
  const [formProf, setFormProf] = useState<string>("");
  const [formBlocks, setFormBlocks] = useState<ScheduleBlock[]>([
    { d: 1, s: 8, e: 10, loc: "" },
  ]);

  // Extra panels
  const [showAudit, setShowAudit] = useState<boolean>(false);
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [importText, setImportText] = useState<string>("");
  const [importing, setImporting] = useState<boolean>(false);
  const [copySourcePeriod, setCopySourcePeriod] = useState<string>("");
  const [copying, setCopying] = useState<boolean>(false);

  const activeSchool =
    allowedSchools.find((s) => s.id === schoolId) || allowedSchools[0];
  const activePeriod =
    periods.find((p) => p.code === periodCode) || periods[0] || null;
  const isReadOnly =
    Boolean(activePeriod && activePeriod.status === "closed" && !isSuperAdmin);

  // Sync external initial props when switching from OREFI Monitor
  useEffect(() => {
    if (
      initialSchoolId &&
      allowedSchools.some((s) => s.id === initialSchoolId)
    ) {
      setSchoolId(initialSchoolId);
    }
  }, [initialSchoolId, allowedSchools]);

  useEffect(() => {
    if (initialPeriodCode && periods.some((p) => p.code === initialPeriodCode)) {
      setPeriodCode(initialPeriodCode);
    }
  }, [initialPeriodCode, periods]);

  const loadSchedule = useCallback(
    async (targetSchool: string, targetPeriod: string) => {
      setLoading(true);
      setFeedback(null);
      try {
        const res = await fetch(
          `/api/horarios/schedules/${encodeURIComponent(
            targetSchool
          )}/${encodeURIComponent(targetPeriod)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as ScheduleResponseOut & {
          detail?: string;
        };
        if (!res.ok) {
          setFeedback({
            type: "error",
            text: data.detail || "No se pudo cargar la oferta de horarios.",
          });
          return;
        }
        setSchedule(data);
        // If current semester exceeds school's count or has 0 courses while another has courses
        setSemesterNum((prev) => {
          const maxSem = data.semesters.length || 10;
          if (prev > maxSem) return 1;
          const currentHas =
            (data.semesters.find((s) => s.semesterNum === prev)?.courses.length ||
              0) > 0;
          if (!currentHas) {
            const firstWithCourses = data.semesters.find(
              (s) => s.courses.length > 0
            );
            if (firstWithCourses) return firstWithCourses.semesterNum;
          }
          return prev;
        });
      } catch {
        setFeedback({
          type: "error",
          text: "Error de conexión al consultar los horarios.",
        });
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadSchedule(schoolId, periodCode);
    resetCourseForm(1);
  }, [schoolId, periodCode, loadSchedule]);

  // Keep form semester aligned when switching semester tab (if not editing)
  useEffect(() => {
    if (!editingCourseId) {
      setFormSemester(semesterNum);
    }
  }, [semesterNum, editingCourseId]);

  const allCoursesFlat: ScheduleCourseWithBlocks[] = useMemo(() => {
    if (!schedule) return [];
    const list: ScheduleCourseWithBlocks[] = [];
    for (const sem of schedule.semesters) {
      for (const c of sem.courses) {
        list.push({
          id: Number(c.id),
          schoolId,
          periodCode,
          semesterNum: sem.semesterNum,
          name: c.name,
          prof: c.prof,
          blocks: c.blocks,
        });
      }
    }
    return list;
  }, [schedule, schoolId, periodCode]);

  const currentSemesterGroup = useMemo(
    () =>
      schedule?.semesters.find((s) => s.semesterNum === semesterNum) || null,
    [schedule, semesterNum]
  );

  const schoolAudit = useMemo(
    () => computeSchoolAudit(allCoursesFlat, allowElectiveOverlap),
    [allCoursesFlat, allowElectiveOverlap]
  );

  const liveConflicts = useMemo(() => {
    if (!formName.trim() || formBlocks.length === 0) return null;
    return evaluateCourseConflicts({
      existingCourses: allCoursesFlat,
      semesterNum: formSemester,
      candidateName: formName.trim(),
      candidateProf: formProf.trim() || "Por asignar",
      candidateBlocks: formBlocks,
      excludeCourseId: editingCourseId ? Number(editingCourseId) : null,
      allowElectiveOverlap,
    });
  }, [
    allCoursesFlat,
    formSemester,
    formName,
    formProf,
    formBlocks,
    editingCourseId,
    allowElectiveOverlap,
  ]);

  const suggestionsForSemester = useMemo(() => {
    const bySchool = PENSUM_SUGGESTIONS_BY_SCHOOL[schoolId];
    return bySchool?.[formSemester] || [];
  }, [schoolId, formSemester]);

  function resetCourseForm(targetSem = semesterNum) {
    setEditingCourseId(null);
    setFormSemester(targetSem);
    setFormName("");
    setFormProf("");
    setFormBlocks([{ d: 1, s: 8, e: 10, loc: "" }]);
  }

  function startEditCourse(course: ScheduleCourseOut, semNum: number) {
    setSemesterNum(semNum);
    setEditingCourseId(course.id);
    setFormSemester(semNum);
    setFormName(course.name);
    setFormProf(course.prof);
    setFormBlocks(
      course.blocks.length > 0
        ? course.blocks.map((b) => ({ ...b }))
        : [{ d: 1, s: 8, e: 10, loc: "" }]
    );
    setFeedback(null);
  }

  function startQuickAddAtSlot(day: number, hour: number) {
    if (isReadOnly) return;
    setEditingCourseId(null);
    setFormSemester(semesterNum);
    setFormName("");
    setFormProf("");
    setFormBlocks([{ d: day, s: hour, e: Math.min(21, hour + 2), loc: "" }]);
    setFeedback(null);
  }

  function updateBlock(index: number, patch: Partial<ScheduleBlock>) {
    setFormBlocks((prev) =>
      prev.map((b, i) => {
        if (i !== index) return b;
        const next = { ...b, ...patch };
        if (next.e <= next.s) {
          next.e = Math.min(21, next.s + 1);
        }
        return next;
      })
    );
  }

  function addBlockRow() {
    setFormBlocks((prev) => [...prev, { d: 3, s: 8, e: 10, loc: "" }]);
  }

  function removeBlockRow(index: number) {
    setFormBlocks((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSaveCourse(e: React.FormEvent, forceOverride = false) {
    e.preventDefault();
    if (isReadOnly) return;
    setFeedback(null);

    if (!formName.trim()) {
      setFeedback({
        type: "error",
        text: "Ingresa el nombre de la asignatura.",
      });
      return;
    }

    if (formBlocks.length === 0) {
      setFeedback({
        type: "error",
        text: "Agrega al menos un bloque horario.",
      });
      return;
    }

    setSaving(true);
    try {
      const url = editingCourseId
        ? `/api/horarios/schedules/${encodeURIComponent(
            schoolId
          )}/${encodeURIComponent(periodCode)}/courses/${encodeURIComponent(
            editingCourseId
          )}`
        : `/api/horarios/schedules/${encodeURIComponent(
            schoolId
          )}/${encodeURIComponent(periodCode)}/courses`;

      const res = await fetch(url, {
        method: editingCourseId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          semester_num: formSemester,
          name: formName.trim(),
          prof: formProf.trim() || "Por asignar",
          blocks: formBlocks,
          strict_mode: strictMode,
          allow_elective_overlap: allowElectiveOverlap,
          force_override: forceOverride,
        }),
      });

      const data = (await res.json()) as {
        id?: string;
        detail?: string | { message?: string };
      };

      if (!res.ok) {
        const msg =
          typeof data.detail === "string"
            ? data.detail
            : data.detail?.message || "No se pudo guardar la materia.";
        setFeedback({ type: "error", text: msg });
        return;
      }

      const wasEditing = Boolean(editingCourseId);
      const savedName = formName.trim();
      setSemesterNum(formSemester);
      resetCourseForm(formSemester);
      await loadSchedule(schoolId, periodCode);
      setFeedback({
        type: "success",
        text: wasEditing
          ? `Asignatura "${savedName}" actualizada en SQLite.`
          : `Asignatura "${savedName}" cargada en SQLite y visible en la vista estudiante.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Error de conexión al guardar la asignatura.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCourse(course: ScheduleCourseOut) {
    if (isReadOnly) return;
    if (!window.confirm(`¿Eliminar la asignatura "${course.name}" de ${periodCode}?`)) {
      return;
    }

    setFeedback(null);
    try {
      const res = await fetch(
        `/api/horarios/schedules/${encodeURIComponent(
          schoolId
        )}/${encodeURIComponent(periodCode)}/courses/${encodeURIComponent(
          course.id
        )}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: "No se pudo eliminar la asignatura.",
        });
        return;
      }
      if (editingCourseId === course.id) {
        resetCourseForm(semesterNum);
      }
      await loadSchedule(schoolId, periodCode);
      setFeedback({
        type: "success",
        text: `Asignatura "${course.name}" eliminada.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Error de conexión al eliminar.",
      });
    }
  }

  async function handleClearSemester() {
    if (isReadOnly) return;
    if (
      !window.confirm(
        `¿Eliminar TODAS las materias del Semestre ${SCHEDULE_ROMAN[semesterNum - 1]} en ${activeSchool?.name} (${periodCode})?`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(
        `/api/horarios/schedules/${encodeURIComponent(
          schoolId
        )}/${encodeURIComponent(periodCode)}/semesters/${semesterNum}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setFeedback({ type: "error", text: "No se pudo vaciar el semestre." });
        return;
      }
      resetCourseForm(semesterNum);
      await loadSchedule(schoolId, periodCode);
      setFeedback({
        type: "success",
        text: `Semestre ${SCHEDULE_ROMAN[semesterNum - 1]} vaciado correctamente.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Error de conexión." });
    }
  }

  async function handleCopyFromPeriod() {
    if (isReadOnly || !copySourcePeriod || copySourcePeriod === periodCode) return;
    if (
      !window.confirm(
        `Esto reemplazará la oferta de ${activeSchool?.name} en ${periodCode} con la del período ${copySourcePeriod}. ¿Continuar?`
      )
    ) {
      return;
    }
    setCopying(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/horarios/schedules/${encodeURIComponent(
          schoolId
        )}/${encodeURIComponent(periodCode)}/copy-from/${encodeURIComponent(
          copySourcePeriod
        )}`,
        { method: "POST" }
      );
      const data = (await res.json()) as { copied?: number; detail?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.detail || "No se pudo copiar la oferta.",
        });
        return;
      }
      await loadSchedule(schoolId, periodCode);
      setFeedback({
        type: "success",
        text: `Se copiaron ${data.copied || 0} asignaturas desde ${copySourcePeriod} hacia ${periodCode}.`,
      });
      setCopySourcePeriod("");
    } catch {
      setFeedback({ type: "error", text: "Error de conexión al copiar." });
    } finally {
      setCopying(false);
    }
  }

  async function handleBulkImport() {
    if (isReadOnly) return;
    const lines = importText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));

    if (lines.length === 0) return;

    // Group rows by semester + name + prof
    // Format: Semestre;Materia;Profesor;Dia(1-6);Inicio;Fin;Aula
    const grouped = new Map<
      string,
      { semester_num: number; name: string; prof: string; blocks: ScheduleBlock[] }
    >();

    for (const line of lines) {
      const parts = line.split(/[;,\t]/).map((p) => p.trim());
      if (parts.length < 6) continue;
      const semNum = Number(parts[0]);
      const name = parts[1];
      const prof = parts[2] || "Por asignar";
      const d = Number(parts[3]);
      const s = Number(parts[4]);
      const e = Number(parts[5]);
      const loc = parts[6] || "";

      if (
        !Number.isInteger(semNum) ||
        semNum < 1 ||
        semNum > (activeSchool?.semestersCount || 10) ||
        !name ||
        !Number.isInteger(d) ||
        d < 1 ||
        d > 6 ||
        !Number.isInteger(s) ||
        s < 7 ||
        s > 20 ||
        !Number.isInteger(e) ||
        e <= s ||
        e > 21
      ) {
        continue;
      }

      const key = `${semNum}::${name.toLowerCase()}::${prof.toLowerCase()}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.blocks.push({ d, s, e, loc });
      } else {
        grouped.set(key, {
          semester_num: semNum,
          name,
          prof,
          blocks: [{ d, s, e, loc }],
        });
      }
    }

    const coursesToImport = Array.from(grouped.values());
    if (coursesToImport.length === 0) {
      setFeedback({
        type: "error",
        text: "No se detectaron líneas válidas. Usa: Semestre;Materia;Profesor;Dia(1-6);Inicio;Fin;Aula",
      });
      return;
    }

    setImporting(true);
    try {
      const res = await fetch(
        `/api/horarios/schedules/${encodeURIComponent(
          schoolId
        )}/${encodeURIComponent(periodCode)}/bulk-import`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courses: coursesToImport,
            only_clean: strictMode,
            allow_elective_overlap: allowElectiveOverlap,
          }),
        }
      );
      const data = (await res.json()) as {
        inserted?: number;
        skipped?: number;
        detail?: string;
      };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.detail || "No se pudo importar.",
        });
        return;
      }
      setShowImportModal(false);
      setImportText("");
      await loadSchedule(schoolId, periodCode);
      setFeedback({
        type: "success",
        text: `Importación completada: ${data.inserted || 0} materia(s) cargadas, ${data.skipped || 0} omitidas.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Error de conexión al importar." });
    } finally {
      setImporting(false);
    }
  }

  function handleExportCsv() {
    if (!schedule) return;
    const rows: string[] = [
      "Semestre,Materia,Profesor,Dia,Inicio,Fin,Aula",
    ];
    for (const sem of schedule.semesters) {
      for (const c of sem.courses) {
        for (const b of c.blocks) {
          rows.push(
            [
              sem.semesterNum,
              `"${c.name.replace(/"/g, '""')}"`,
              `"${c.prof.replace(/"/g, '""')}"`,
              b.d,
              b.s,
              b.e,
              `"${(b.loc || "").replace(/"/g, '""')}"`,
            ].join(",")
          );
        }
      }
    }
    downloadFile(
      "\uFEFF" + rows.join("\n"),
      `horarios_${schoolId}_${periodCode}.csv`,
      "text/csv;charset=utf-8;"
    );
  }

  // Blocks for current semester grid
  const semesterGridBlocks = useMemo(() => {
    if (!currentSemesterGroup) return [];
    const items: Array<{
      key: string;
      course: ScheduleCourseOut;
      day: number;
      start: number;
      end: number;
      loc: string;
      colorClass: string;
      hasCollision: boolean;
    }> = [];

    const criticalIds = new Set<string>();
    for (const col of schoolAudit.semesterCritical) {
      if (col.semIdx === semesterNum - 1) {
        criticalIds.add(col.courseA.id);
        criticalIds.add(col.courseB.id);
      }
    }

    currentSemesterGroup.courses.forEach((course, cIdx) => {
      const colorClass = BLOCK_PALETTE[cIdx % BLOCK_PALETTE.length];
      course.blocks.forEach((b, bIdx) => {
        items.push({
          key: `${course.id}-${bIdx}`,
          course,
          day: b.d,
          start: b.s,
          end: b.e,
          loc: b.loc,
          colorClass,
          hasCollision: criticalIds.has(course.id),
        });
      });
    });

    return items;
  }, [currentSemesterGroup, schoolAudit, semesterNum]);

  const totalAuditAlerts =
    schoolAudit.semesterCritical.length +
    schoolAudit.profCollisions.length +
    schoolAudit.roomCollisions.length;

  const publicViewHref =
    schoolId === "basica"
      ? `/planificador?school=basica&period=${encodeURIComponent(periodCode)}`
      : `/escuelas/${schoolId}#planificador-horarios`;

  return (
    <div className="space-y-5">
      {/* Top School + Period Selector Bar */}
      <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            {allowedSchools.length > 1 ? (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Escuela
                </label>
                <select
                  value={schoolId}
                  onChange={(e) => setSchoolId(e.target.value)}
                  className="mt-1 rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-extrabold text-[#001A4D] focus:border-[#0039A6] focus:outline-none"
                >
                  {allowedSchools.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Escuela Asignada
                </span>
                <div className="mt-1 text-base font-extrabold text-[#001A4D]">
                  {activeSchool?.name}
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Período Lectivo
              </label>
              <select
                value={periodCode}
                onChange={(e) => setPeriodCode(e.target.value)}
                className="mt-1 rounded-sm border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-extrabold text-slate-900 focus:border-[#0039A6] focus:outline-none"
              >
                {periods.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} ·{" "}
                    {p.status === "planning"
                      ? "Carga Abierta"
                      : p.status === "active"
                        ? "Vigente"
                        : "Cerrado"}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-sm border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Oferta
              </span>
              <span className="font-mono text-sm font-extrabold text-[#0039A6]">
                {allCoursesFlat.length} materias
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAudit((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-bold transition-colors ${
                totalAuditAlerts > 0
                  ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                  : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Auditoría ({totalAuditAlerts})
            </button>

            {!isReadOnly && (
              <button
                type="button"
                onClick={() => setShowImportModal(true)}
                className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#0039A6] hover:text-[#0039A6]"
              >
                <Upload className="h-3.5 w-3.5" />
                Importar CSV
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={allCoursesFlat.length === 0}
              className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#0039A6] hover:text-[#0039A6] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV
            </button>

            <button
              type="button"
              onClick={() => void loadSchedule(schoolId, periodCode)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#0039A6] hover:text-[#0039A6]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Recargar
            </button>

            <Link
              href={publicViewHref}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#0039A6] px-3 py-2 text-xs font-bold text-white hover:bg-[#002B7F]"
            >
              Vista Estudiante
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Copy from period + Collision rules strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={strictMode}
                onChange={(e) => setStrictMode(e.target.checked)}
                className="rounded text-[#0039A6]"
              />
              <span>Modo Estricto (bloquear choques del mismo semestre)</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={allowElectiveOverlap}
                onChange={(e) => setAllowElectiveOverlap(e.target.checked)}
                className="rounded text-[#0039A6]"
              />
              <span>Permitir cruce entre Electivas</span>
            </label>
          </div>

          {!isReadOnly && periods.length > 1 && (
            <div className="flex items-center gap-2">
              <select
                value={copySourcePeriod}
                onChange={(e) => setCopySourcePeriod(e.target.value)}
                className="rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value="">Copiar oferta desde período...</option>
                {periods
                  .filter((p) => p.code !== periodCode)
                  .map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.code} ({p.name})
                    </option>
                  ))}
              </select>
              <button
                type="button"
                disabled={!copySourcePeriod || copying}
                onClick={handleCopyFromPeriod}
                className="inline-flex items-center gap-1 rounded-sm bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-900 disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5" />
                {copying ? "Copiando..." : "Copiar"}
              </button>
            </div>
          )}
        </div>
      </div>

      {isReadOnly && (
        <div className="rounded-sm border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
          El período {periodCode} está marcado como <strong>Cerrado</strong> por OREFI
          (solo lectura para secretarías).
        </div>
      )}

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

      {/* Collapsible School-Wide Audit Report */}
      {showAudit && (
        <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#001A4D]">
                Auditoría Integral de Colisiones — {activeSchool?.name} ({periodCode})
              </h3>
              <p className="text-xs text-slate-500">
                Verifica choques en el mismo semestre, docentes asignados a dos aulas a la
                vez y conflictos de salón.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAudit(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-sm border border-slate-200 bg-slate-50 p-3.5">
              <h4 className="text-xs font-extrabold uppercase text-red-700">
                Choques Críticos de Semestre ({schoolAudit.semesterCritical.length})
              </h4>
              {schoolAudit.semesterCritical.length === 0 ? (
                <p className="mt-2 text-xs text-emerald-700">
                  ✓ Sin colisiones críticas de semestre.
                </p>
              ) : (
                <ul className="mt-2 space-y-2 text-xs">
                  {schoolAudit.semesterCritical.map((c, idx) => (
                    <li
                      key={idx}
                      className="rounded border border-red-200 bg-white p-2 text-slate-800"
                    >
                      <div className="font-bold text-red-700">{c.semName}</div>
                      <div>
                        {c.courseA.name} <strong>↔</strong> {c.courseB.name}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-sm border border-slate-200 bg-slate-50 p-3.5">
              <h4 className="text-xs font-extrabold uppercase text-amber-800">
                Choques de Profesor ({schoolAudit.profCollisions.length})
              </h4>
              {schoolAudit.profCollisions.length === 0 ? (
                <p className="mt-2 text-xs text-emerald-700">
                  ✓ Ningún docente con cruce de horario.
                </p>
              ) : (
                <ul className="mt-2 space-y-2 text-xs">
                  {schoolAudit.profCollisions.map((c, idx) => (
                    <li
                      key={idx}
                      className="rounded border border-amber-200 bg-white p-2 text-slate-800"
                    >
                      <div className="font-bold text-amber-800">{c.prof}</div>
                      <div>
                        {c.courseA.name} ({c.courseA.semName}) ↔ {c.courseB.name} (
                        {c.courseB.semName})
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-sm border border-slate-200 bg-slate-50 p-3.5">
              <h4 className="text-xs font-extrabold uppercase text-blue-800">
                Choques de Aula ({schoolAudit.roomCollisions.length})
              </h4>
              {schoolAudit.roomCollisions.length === 0 ? (
                <p className="mt-2 text-xs text-emerald-700">
                  ✓ Sin salones asignados simultáneamente.
                </p>
              ) : (
                <ul className="mt-2 space-y-2 text-xs">
                  {schoolAudit.roomCollisions.map((c, idx) => (
                    <li
                      key={idx}
                      className="rounded border border-blue-200 bg-white p-2 text-slate-800"
                    >
                      <div className="font-bold text-blue-800">Aula: {c.loc}</div>
                      <div>
                        {c.courseA.name} ↔ {c.courseB.name}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Semester Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-white p-2.5">
        <div className="flex flex-wrap gap-1.5">
          {(schedule?.semesters || []).map((sem) => {
            const active = sem.semesterNum === semesterNum;
            return (
              <button
                key={sem.semesterNum}
                type="button"
                onClick={() => setSemesterNum(sem.semesterNum)}
                className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#001A4D] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span>Sem. {SCHEDULE_ROMAN[sem.semesterNum - 1]}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-slate-600"
                  }`}
                >
                  {sem.courses.length}
                </span>
              </button>
            );
          })}
        </div>

        {!isReadOnly && (currentSemesterGroup?.courses.length || 0) > 0 && (
          <button
            type="button"
            onClick={handleClearSemester}
            className="inline-flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Vaciar Sem. {SCHEDULE_ROMAN[semesterNum - 1]}
          </button>
        )}
      </div>

      {/* Main Split: Course Editor Form (left) + Semester Weekly Grid & List (right) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Course Form */}
        <form
          onSubmit={(e) => handleSaveCourse(e, false)}
          className="space-y-4 rounded-md border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#001A4D]">
              {editingCourseId ? (
                <>
                  <Pencil className="h-4 w-4 text-[#0039A6]" />
                  Editar Asignatura
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 text-[#0039A6]" />
                  Cargar Asignatura
                </>
              )}
            </h3>
            {editingCourseId && (
              <button
                type="button"
                onClick={() => resetCourseForm(semesterNum)}
                className="text-xs font-bold text-slate-500 hover:text-slate-900"
              >
                Cancelar edición
              </button>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Semestre
            </label>
            <select
              value={formSemester}
              disabled={isReadOnly}
              onChange={(e) => setFormSemester(Number(e.target.value))}
              className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-[#0039A6] focus:outline-none"
            >
              {(schedule?.semesters || []).map((s) => (
                <option key={s.semesterNum} value={s.semesterNum}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Nombre de la Asignatura *
            </label>
            <input
              type="text"
              required
              disabled={isReadOnly}
              list="pensum-course-suggestions"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Ej. Circuitos Eléctricos I (Sec 01)"
              className="mt-1 w-full rounded-sm border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#0039A6] focus:outline-none"
            />
            <datalist id="pensum-course-suggestions">
              {suggestionsForSemester.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Profesor / Docente
            </label>
            <input
              type="text"
              disabled={isReadOnly}
              value={formProf}
              onChange={(e) => setFormProf(e.target.value)}
              placeholder="Por asignar"
              className="mt-1 w-full rounded-sm border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#0039A6] focus:outline-none"
            />
          </div>

          {/* Dynamic Time Blocks */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Bloques Horarios ({formBlocks.length})
              </label>
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={addBlockRow}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0039A6] hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  Agregar bloque
                </button>
              )}
            </div>

            {formBlocks.map((b, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-sm border border-slate-200 bg-slate-50 p-2.5"
              >
                <div className="grid grid-cols-3 gap-1.5">
                  <select
                    value={b.d}
                    disabled={isReadOnly}
                    onChange={(e) => updateBlock(idx, { d: Number(e.target.value) })}
                    className="rounded-sm border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold"
                  >
                    {SCHEDULE_DAYS.map((day) => (
                      <option key={day.id} value={day.id}>
                        {day.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={b.s}
                    disabled={isReadOnly}
                    onChange={(e) => updateBlock(idx, { s: Number(e.target.value) })}
                    className="rounded-sm border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs"
                  >
                    {SCHEDULE_HOURS.map((h) => (
                      <option key={h} value={h}>
                        {formatHourShort(h)}
                      </option>
                    ))}
                  </select>
                  <select
                    value={b.e}
                    disabled={isReadOnly}
                    onChange={(e) => updateBlock(idx, { e: Number(e.target.value) })}
                    className="rounded-sm border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs"
                  >
                    {[8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]
                      .filter((h) => h > b.s)
                      .map((h) => (
                        <option key={h} value={h}>
                          {formatHourShort(h)}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={b.loc}
                    onChange={(e) => updateBlock(idx, { loc: e.target.value })}
                    placeholder="Aula / Laboratorio (ej. S-141, Lab Hechicera)"
                    className="flex-1 rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  {!isReadOnly && formBlocks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBlockRow(idx)}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Quitar bloque"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Live Pre-Save Collision Feedback */}
          {liveConflicts && (
            <div className="space-y-1.5 text-[11px]">
              {liveConflicts.internalOverlaps.length > 0 && (
                <div className="rounded-sm border border-red-300 bg-red-50 p-2.5 font-semibold text-red-800">
                  Los bloques de esta misma materia se solapan entre sí.
                </div>
              )}
              {liveConflicts.sameSemCritical.length > 0 && (
                <div className="rounded-sm border border-red-300 bg-red-50 p-2.5 text-red-800">
                  <div className="flex items-center gap-1 font-extrabold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Colisión crítica en Sem. {SCHEDULE_ROMAN[formSemester - 1]}:
                  </div>
                  {liveConflicts.sameSemCritical.map((c, i) => (
                    <div key={i}>
                      • Choca con <strong>{c.otherCourseName}</strong> (
                      {SCHEDULE_DAYS.find((d) => d.id === c.overlap.d)?.short}{" "}
                      {c.overlap.s}:00-{c.overlap.e}:00)
                    </div>
                  ))}
                </div>
              )}
              {liveConflicts.profConflicts.length > 0 && (
                <div className="rounded-sm border border-amber-300 bg-amber-50 p-2.5 text-amber-900">
                  <strong>Aviso de profesor:</strong> {liveConflicts.profConflicts[0].prof}{" "}
                  ya dicta {liveConflicts.profConflicts[0].otherCourseName} (
                  {liveConflicts.profConflicts[0].otherSemester}) en ese horario.
                </div>
              )}
              {liveConflicts.roomConflicts.length > 0 && (
                <div className="rounded-sm border border-blue-300 bg-blue-50 p-2.5 text-blue-900">
                  <strong>Aviso de aula ({liveConflicts.roomConflicts[0].loc}):</strong>{" "}
                  ocupada por {liveConflicts.roomConflicts[0].otherCourseName}.
                </div>
              )}
            </div>
          )}

          {!isReadOnly && (
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-sm bg-[#0039A6] py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#002B7F] disabled:opacity-60"
              >
                {saving
                  ? "Guardando en SQLite..."
                  : editingCourseId
                    ? "Actualizar Asignatura"
                    : "Guardar Asignatura en Oferta"}
              </button>

              {liveConflicts &&
                liveConflicts.sameSemCritical.length > 0 &&
                liveConflicts.internalOverlaps.length === 0 &&
                strictMode && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={(e) => void handleSaveCourse(e, true)}
                    className="w-full rounded-sm border border-amber-400 bg-amber-50 py-2 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                  >
                    Forzar guardado con colisión (excepción)
                  </button>
                )}
            </div>
          )}
        </form>

        {/* Right: Semester Grid + Course List */}
        <div className="space-y-5 lg:col-span-8">
          {/* Interactive Weekly Grid */}
          <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
              <span className="font-extrabold text-[#001A4D]">
                Malla Horaria — {currentSemesterGroup?.name || `Semestre ${semesterNum}`}
              </span>
              {!isReadOnly && (
                <span className="text-[11px] text-slate-500">
                  Haz clic en un espacio vacío para cargar o en una materia para editar
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[640px]">
                <div
                  className="grid border-b border-slate-200 bg-[#001A4D] text-center text-[11px] font-bold uppercase tracking-wider text-white"
                  style={{ gridTemplateColumns: "58px repeat(6, minmax(0, 1fr))" }}
                >
                  <div className="border-r border-white/10 py-2 text-blue-200">Hora</div>
                  {SCHEDULE_DAYS.map((day) => (
                    <div
                      key={day.id}
                      className="border-r border-white/10 py-2 last:border-r-0"
                    >
                      {day.label}
                    </div>
                  ))}
                </div>

                <div
                  className="relative grid bg-slate-200/70"
                  style={{
                    gridTemplateColumns: "58px repeat(6, minmax(0, 1fr))",
                    gridTemplateRows: `repeat(${SCHEDULE_HOURS.length}, 42px)`,
                    gap: "1px",
                  }}
                >
                  {SCHEDULE_HOURS.map((hour, rowIdx) => (
                    <div
                      key={`adm-h-${hour}`}
                      style={{ gridColumn: 1, gridRow: rowIdx + 1 }}
                      className="flex items-center justify-center bg-slate-50 font-mono text-[10px] font-bold text-slate-500"
                    >
                      {formatHourShort(hour)}
                    </div>
                  ))}

                  {SCHEDULE_HOURS.map((hour, rowIdx) =>
                    SCHEDULE_DAYS.map((day, colIdx) => (
                      <button
                        key={`adm-cell-${day.id}-${hour}`}
                        type="button"
                        disabled={isReadOnly}
                        onClick={() => startQuickAddAtSlot(day.id, hour)}
                        style={{ gridColumn: colIdx + 2, gridRow: rowIdx + 1 }}
                        title={
                          isReadOnly
                            ? undefined
                            : `Cargar materia: ${day.label} ${hour}:00`
                        }
                        className="bg-white transition-colors hover:bg-[#EBF2FF]/60 disabled:cursor-default disabled:hover:bg-white"
                      />
                    ))
                  )}

                  {semesterGridBlocks.map((blk) => {
                    const rowStart = blk.start - 7 + 1;
                    const rowSpan = Math.max(1, blk.end - blk.start);
                    return (
                      <button
                        key={blk.key}
                        type="button"
                        onClick={() => startEditCourse(blk.course, semesterNum)}
                        style={{
                          gridColumn: blk.day + 1,
                          gridRow: `${rowStart} / span ${rowSpan}`,
                        }}
                        className={`z-10 m-0.5 flex flex-col justify-between overflow-hidden rounded-sm border border-l-4 p-1.5 text-left shadow-2xs transition-transform hover:scale-[1.01] ${
                          blk.hasCollision
                            ? "border-red-400 border-l-red-600 bg-red-50 text-red-950"
                            : blk.colorClass
                        }`}
                      >
                        <div className="line-clamp-2 text-[10px] font-extrabold leading-tight">
                          {blk.course.name}
                        </div>
                        <div className="truncate text-[9px] opacity-80">
                          {blk.loc || blk.course.prof}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Courses Table for Selected Semester */}
          <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-extrabold text-[#001A4D]">
              Materias Cargadas en {currentSemesterGroup?.name || `Semestre ${semesterNum}`}{" "}
              ({currentSemesterGroup?.courses.length || 0})
            </div>

            {!currentSemesterGroup || currentSemesterGroup.courses.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No hay materias cargadas en este semestre para {periodCode}. Usa el
                formulario de la izquierda o haz clic en la cuadrícula para agregar una.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {currentSemesterGroup.courses.map((course) => (
                  <div
                    key={course.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs hover:bg-slate-50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-extrabold text-slate-900">{course.name}</div>
                      <div className="text-[11px] text-slate-500">
                        Prof. {course.prof}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {course.blocks.map((b, idx) => (
                          <span
                            key={idx}
                            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700"
                          >
                            {SCHEDULE_DAYS.find((d) => d.id === b.d)?.short} {b.s}:00-
                            {b.e}:00{b.loc ? ` · ${b.loc}` : ""}
                          </span>
                        ))}
                      </div>
                    </div>

                    {!isReadOnly && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditCourse(course, semesterNum)}
                          className="inline-flex items-center gap-1 rounded-sm border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:border-[#0039A6] hover:text-[#0039A6]"
                        >
                          <Pencil className="h-3 w-3" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteCourse(course)}
                          className="rounded-sm border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                          title="Eliminar"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bulk CSV Import Modal */}
      {showImportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-md border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#001A4D] px-5 py-4 text-white">
              <div>
                <h3 className="text-sm font-extrabold">
                  Importación Masiva de Materias — {activeSchool?.name} ({periodCode})
                </h3>
                <p className="text-[11px] text-blue-200">
                  Pega una línea por bloque horario usando el formato indicado abajo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="rounded p-1 text-blue-200 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div className="rounded-sm border border-blue-200 bg-blue-50 p-3 font-mono text-[11px] text-blue-950">
                Formato: <strong>Semestre;Materia;Profesor;Dia(1-6);Inicio;Fin;Aula</strong>
                <br />
                Ejemplo: 5;Circuitos Eléctricos I;Francisco Araujo;2;15;17;S-141
              </div>
              <textarea
                rows={8}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={
                  "5;Circuitos Eléctricos I;Francisco Araujo;2;15;17;S-141\n5;Circuitos Eléctricos I;Francisco Araujo;4;14;17;S-141"
                }
                className="w-full rounded-sm border border-slate-300 p-3 font-mono text-xs text-slate-900 focus:border-[#0039A6] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="rounded-sm border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={importing || !importText.trim()}
                  onClick={handleBulkImport}
                  className="rounded-sm bg-[#0039A6] px-4 py-2 text-xs font-bold text-white hover:bg-[#002B7F] disabled:opacity-50"
                >
                  {importing ? "Importando..." : "Importar a SQLite"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
