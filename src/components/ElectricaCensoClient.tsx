"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Lock,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  ELECTRICA_COURSES,
  ELECTRICA_ELECTIVE_DEPARTMENTS,
  ELECTRICA_ELECTIVES,
  ELECTRICA_ITEM_MAP,
  ROMAN_NUMERALS,
  VALID_SEMESTERS,
  type ElectricaCourseItem,
  type ElectricaCurriculumItem,
} from "@/data/electrica-pensum";
import type { ElectricaCensoRecord, ElectricaCensoStudent } from "@/lib/types";

interface ElectricaCensoClientProps {
  initialAllowEdit: boolean;
}

interface FlowchartSlotCourse {
  id: string;
  name: string;
  semester: number;
  uc: number;
  prereqs: string[];
  ucReq: number;
  isSpecialCommunity?: boolean;
  isElectiveSlot?: boolean;
  slotIndex?: number;
}

const ELECTIVE_SLOTS: FlowchartSlotCourse[] = [
  { id: "elec_ix_1", name: "Electiva (IX - 1)", semester: 9, uc: 4, prereqs: [], ucReq: 0, isElectiveSlot: true, slotIndex: 0 },
  { id: "elec_ix_2", name: "Electiva (IX - 2)", semester: 9, uc: 4, prereqs: [], ucReq: 0, isElectiveSlot: true, slotIndex: 1 },
  { id: "elec_x_1", name: "Electiva (X - 1)", semester: 10, uc: 4, prereqs: [], ucReq: 0, isElectiveSlot: true, slotIndex: 2 },
  { id: "elec_x_2", name: "Electiva (X - 2)", semester: 10, uc: 4, prereqs: [], ucReq: 0, isElectiveSlot: true, slotIndex: 3 },
];

const FLOWCHART_COURSES: FlowchartSlotCourse[] = (() => {
  const result: FlowchartSlotCourse[] = [];
  for (let sem = 1; sem <= 10; sem++) {
    const semOblig = ELECTRICA_COURSES.filter((c) => c.semester === sem);
    if (sem === 9) {
      result.push(...semOblig, ELECTIVE_SLOTS[0], ELECTIVE_SLOTS[1]);
    } else if (sem === 10) {
      const relind = semOblig.find((c) => c.id === "relind");
      const trabgrado = semOblig.find((c) => c.id === "trabgrado");
      if (relind) result.push(relind);
      result.push(ELECTIVE_SLOTS[2], ELECTIVE_SLOTS[3]);
      if (trabgrado) result.push(trabgrado);
    } else {
      result.push(...semOblig);
    }
  }
  return result;
})();

const EMPTY_STUDENT: ElectricaCensoStudent = {
  nombre: "",
  cedula: "",
  semestre: "",
  correo: "",
  telefono: "",
};

function normalizeCedula(rawValue: string): string {
  let clean = rawValue.toUpperCase().replace(/[^VE0-9]/g, "");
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

function isValidCedulaFormat(val: string): boolean {
  return /^[VE]0[1-9][0-9]{5,8}$/.test(val.trim());
}

function getAllAncestors(itemId: string): Set<string> {
  const ancestors = new Set<string>();
  function visit(id: string) {
    const item = ELECTRICA_ITEM_MAP[id];
    if (!item || !item.prereqs) return;
    for (const pId of item.prereqs) {
      if (!ancestors.has(pId)) {
        ancestors.add(pId);
        visit(pId);
      }
    }
  }
  visit(itemId);
  return ancestors;
}

function getDirectUnlocksCount(courseId: string): number {
  const obligCount = ELECTRICA_COURSES.filter((c) =>
    c.prereqs.includes(courseId)
  ).length;
  const elecCount = ELECTRICA_ELECTIVES.filter((e) =>
    e.prereqs.includes(courseId)
  ).length;
  return obligCount + elecCount;
}

interface SvgLineItem {
  key: string;
  d: string;
  kind: "default" | "prereq" | "unlock";
}

export function ElectricaCensoClient({
  initialAllowEdit,
}: ElectricaCensoClientProps) {
  const [step, setStep] = useState<number>(1);
  const [allowEdit, setAllowEdit] = useState<boolean>(initialAllowEdit);
  const [studentInfo, setStudentInfo] = useState<ElectricaCensoStudent>(EMPTY_STUDENT);

  const [approvedIds, setApprovedIds] = useState<string[]>([]);
  const [currentIds, setCurrentIds] = useState<string[]>([]);
  const [nextIds, setNextIds] = useState<string[]>([]);

  const [autoPrereqs, setAutoPrereqs] = useState<boolean>(true);
  const [hoveredCourseId, setHoveredCourseId] = useState<string | null>(null);

  // Lookup & existing record status
  const [lookupInput, setLookupInput] = useState<string>("");
  const [lookupLoading, setLookupLoading] = useState<boolean>(false);
  const [lookupNotice, setLookupNotice] = useState<{
    type: "info" | "success" | "warning" | "error";
    text: string;
  } | null>(null);

  const [loadedExistingRecord, setLoadedExistingRecord] = useState<boolean>(false);
  const [isReadOnly, setIsReadOnly] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [checkingStep1, setCheckingStep1] = useState<boolean>(false);

  // Submission state
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitBanner, setSubmitBanner] = useState<{
    type: "success" | "error";
    title: string;
    detail: string;
  } | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Flowchart SVG connectors refs
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const electivesSectionRef = useRef<HTMLDivElement | null>(null);
  const [svgSize, setSvgSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [svgLines, setSvgLines] = useState<SvgLineItem[]>([]);

  // Clear any legacy localStorage keys on mount (we NEVER store census data in localStorage)
  useEffect(() => {
    try {
      window.localStorage.removeItem("ula_ie_planificacion_v3");
      window.localStorage.removeItem("ula_ie_censo_registros_v1");
      window.localStorage.removeItem("ula_ie_google_script_url");
    } catch {
      // ignore storage access issues
    }
  }, []);

  const approvedSet = useMemo(() => new Set(approvedIds), [approvedIds]);
  const currentSet = useMemo(() => new Set(currentIds), [currentIds]);
  const nextSet = useMemo(() => new Set(nextIds), [nextIds]);

  const approvedUC = useMemo(
    () => approvedIds.reduce((sum, id) => sum + (ELECTRICA_ITEM_MAP[id]?.uc || 0), 0),
    [approvedIds]
  );
  const currentUC = useMemo(
    () => currentIds.reduce((sum, id) => sum + (ELECTRICA_ITEM_MAP[id]?.uc || 0), 0),
    [currentIds]
  );
  const nextUC = useMemo(
    () => nextIds.reduce((sum, id) => sum + (ELECTRICA_ITEM_MAP[id]?.uc || 0), 0),
    [nextIds]
  );
  const projectedBaseUC = approvedUC + currentUC;

  const approvedRegularCount = useMemo(
    () =>
      approvedIds.filter((id) => !ELECTRICA_ITEM_MAP[id]?.isSpecialCommunity).length,
    [approvedIds]
  );

  const canTakeInCurrent = useCallback(
    (item: ElectricaCurriculumItem, appSet: Set<string>, appUC: number): boolean => {
      if (appSet.has(item.id)) return false;
      if ("ucReq" in item && item.ucReq && appUC < item.ucReq) return false;
      for (const pId of item.prereqs) {
        if (!appSet.has(pId)) return false;
      }
      return true;
    },
    []
  );

  const canTakeInNext = useCallback(
    (
      item: ElectricaCurriculumItem,
      appSet: Set<string>,
      curSet: Set<string>,
      projUC: number
    ): boolean => {
      if (appSet.has(item.id) || curSet.has(item.id)) return false;
      if ("ucReq" in item && item.ucReq && projUC < item.ucReq) return false;
      for (const pId of item.prereqs) {
        if (!appSet.has(pId) && !curSet.has(pId)) return false;
      }
      return true;
    },
    []
  );

  const applySelectionSets = useCallback(
    (nextApproved: Set<string>, nextCurrent: Set<string>, nextPlanned: Set<string>) => {
      const cleanCur = new Set(nextCurrent);
      const cleanNext = new Set(nextPlanned);

      nextApproved.forEach((id) => {
        cleanCur.delete(id);
        cleanNext.delete(id);
      });
      cleanCur.forEach((id) => {
        cleanNext.delete(id);
      });

      const appUC = Array.from(nextApproved).reduce(
        (s, id) => s + (ELECTRICA_ITEM_MAP[id]?.uc || 0),
        0
      );
      const curUC = Array.from(cleanCur).reduce(
        (s, id) => s + (ELECTRICA_ITEM_MAP[id]?.uc || 0),
        0
      );
      const projUC = appUC + curUC;

      Array.from(cleanNext).forEach((id) => {
        const item = ELECTRICA_ITEM_MAP[id];
        if (!item || !canTakeInNext(item, nextApproved, cleanCur, projUC)) {
          cleanNext.delete(id);
        }
      });

      setApprovedIds(Array.from(nextApproved));
      setCurrentIds(Array.from(cleanCur));
      setNextIds(Array.from(cleanNext));
    },
    [canTakeInNext]
  );

  // SVG connectors calculation for steps 2 & 3
  const recomputeSvgLines = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || (step !== 2 && step !== 3)) return;

    const canvasRect = canvas.getBoundingClientRect();
    setSvgSize({ width: canvas.scrollWidth, height: canvas.scrollHeight });

    const bg: SvgLineItem[] = [];
    const fg: SvgLineItem[] = [];

    for (const target of ELECTRICA_COURSES) {
      const targetEl = cardRefs.current[target.id];
      if (!targetEl) continue;
      const tRect = targetEl.getBoundingClientRect();

      for (const sourceId of target.prereqs) {
        const sourceEl = cardRefs.current[sourceId];
        if (!sourceEl) continue;
        const sRect = sourceEl.getBoundingClientRect();

        const x1 = sRect.right - canvasRect.left;
        const y1 = sRect.top + sRect.height / 2 - canvasRect.top;
        const x2 = tRect.left - canvasRect.left;
        const y2 = tRect.top + tRect.height / 2 - canvasRect.top;
        const dx = Math.max(Math.abs(x2 - x1) * 0.48, 28);
        const pathData = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

        if (hoveredCourseId && target.id === hoveredCourseId) {
          fg.push({ key: `${sourceId}->${target.id}`, d: pathData, kind: "prereq" });
        } else if (hoveredCourseId && sourceId === hoveredCourseId) {
          fg.push({ key: `${sourceId}->${target.id}`, d: pathData, kind: "unlock" });
        } else {
          bg.push({ key: `${sourceId}->${target.id}`, d: pathData, kind: "default" });
        }
      }
    }

    setSvgLines([...bg, ...fg]);
  }, [step, hoveredCourseId]);

  useEffect(() => {
    if (step !== 2 && step !== 3) return;
    const timer = window.setTimeout(recomputeSvgLines, 50);
    const onResize = () => requestAnimationFrame(recomputeSvgLines);
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, [step, hoveredCourseId, approvedIds, currentIds, recomputeSvgLines]);

  function loadRecordIntoState(record: ElectricaCensoRecord, canEditRecord: boolean) {
    setStudentInfo({ ...record.estudiante });
    setApprovedIds(record.approvedIds || []);
    setCurrentIds(record.currentIds || []);
    setNextIds(record.nextIds || []);
    setLoadedExistingRecord(true);
    setAllowEdit(canEditRecord);
    setIsReadOnly(!canEditRecord);
    setSubmitBanner(null);
    setFormErrors([]);
  }

  async function handleCedulaLookup(e: React.FormEvent) {
    e.preventDefault();
    const formatted = normalizeCedula(lookupInput);
    setLookupInput(formatted);
    setLookupNotice(null);

    if (!isValidCedulaFormat(formatted)) {
      setLookupNotice({
        type: "error",
        text: "Ingresa una cédula válida con formato V0 seguido de tu número (ej. V027709713).",
      });
      return;
    }

    setLookupLoading(true);
    try {
      const res = await fetch(
        `/api/electrica/censo/lookup?cedula=${encodeURIComponent(formatted)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        found?: boolean;
        allowEdit?: boolean;
        record?: ElectricaCensoRecord | null;
        error?: string;
      };

      if (!res.ok) {
        setLookupNotice({
          type: "error",
          text: data.error || "No se pudo consultar la cédula.",
        });
        return;
      }

      if (typeof data.allowEdit === "boolean") {
        setAllowEdit(data.allowEdit);
      }

      if (data.found && data.record) {
        const canEdit = Boolean(data.allowEdit);
        loadRecordIntoState(data.record, canEdit);
        if (canEdit) {
          setLookupNotice({
            type: "success",
            text: `Expediente encontrado para ${data.record.estudiante.nombre} (${data.record.estudiante.cedula}). La edición está habilitada: puedes revisar o actualizar tus datos y materias.`,
          });
        } else {
          setLookupNotice({
            type: "warning",
            text: `Expediente encontrado para ${data.record.estudiante.nombre} (${data.record.estudiante.cedula}). La Coordinación de Ingeniería Eléctrica tiene la edición bloqueada actualmente (solo lectura).`,
          });
          setStep(5);
        }
      } else {
        setLoadedExistingRecord(false);
        setIsReadOnly(false);
        setStudentInfo((prev) => ({ ...prev, cedula: formatted }));
        setLookupNotice({
          type: "info",
          text: `No se encontró un registro previo para ${formatted}. Completa el formulario inferior para realizar tu planificación.`,
        });
      }
    } catch {
      setLookupNotice({
        type: "error",
        text: "Error de conexión al consultar la base de datos.",
      });
    } finally {
      setLookupLoading(false);
    }
  }

  function validateStudentInfo(info: ElectricaCensoStudent): {
    valid: boolean;
    normalized: ElectricaCensoStudent;
    errors: string[];
  } {
    const nombre = info.nombre.trim();
    const cedula = info.cedula.trim() ? normalizeCedula(info.cedula.trim()) : "";
    const semestre = info.semestre.trim();
    const correo = info.correo.trim();
    const telefono = info.telefono.trim();

    const errors: string[] = [];
    if (nombre.length < 3) errors.push("Ingresa tu nombre y apellido completo.");
    if (!isValidCedulaFormat(cedula))
      errors.push("La cédula debe tener el formato V0 seguido de tu número (ejemplo: V027709713).");
    if (!semestre) errors.push("Selecciona el semestre que estás cursando actualmente.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo))
      errors.push("Ingresa un correo electrónico válido.");
    if (telefono.replace(/\D/g, "").length < 7)
      errors.push("Ingresa un número de teléfono válido.");

    return {
      valid: errors.length === 0,
      normalized: { nombre, cedula, semestre, correo, telefono },
      errors,
    };
  }

  async function handleStep1Submit(e: React.FormEvent) {
    e.preventDefault();
    const { valid, normalized, errors } = validateStudentInfo(studentInfo);
    setStudentInfo(normalized);

    if (!valid) {
      setFormErrors(errors);
      return;
    }

    setFormErrors([]);

    // If not already loaded from DB, check if this cédula already exists in SQLite
    if (!loadedExistingRecord) {
      setCheckingStep1(true);
      try {
        const res = await fetch(
          `/api/electrica/censo/lookup?cedula=${encodeURIComponent(normalized.cedula)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            found?: boolean;
            allowEdit?: boolean;
            record?: ElectricaCensoRecord | null;
          };
          if (typeof data.allowEdit === "boolean") {
            setAllowEdit(data.allowEdit);
          }
          if (data.found && data.record) {
            if (!data.allowEdit) {
              loadRecordIntoState(data.record, false);
              setLookupNotice({
                type: "warning",
                text: `La cédula ${normalized.cedula} ya tiene una planificación registrada y la Coordinación tiene deshabilitada la edición. Se muestra tu reporte en modo solo lectura.`,
              });
              setStep(5);
              return;
            }
            // Edit is allowed: preload existing course selections while preserving the form data they just entered
            setApprovedIds(data.record.approvedIds || []);
            setCurrentIds(data.record.currentIds || []);
            setNextIds(data.record.nextIds || []);
            setLoadedExistingRecord(true);
            setIsReadOnly(false);
            setLookupNotice({
              type: "success",
              text: `Se cargaron automáticamente las materias previamente registradas para ${normalized.cedula} para que puedas actualizarlas.`,
            });
          }
        }
      } catch {
        // allow continuing if check transiently fails; POST will still enforce edit lock server-side
      } finally {
        setCheckingStep1(false);
      }
    }

    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function tryGoToStep(targetStep: number) {
    if (isReadOnly && targetStep !== 5) {
      return;
    }
    if (targetStep > 1) {
      const { valid, normalized, errors } = validateStudentInfo(studentInfo);
      setStudentInfo(normalized);
      if (!valid) {
        setFormErrors(errors);
        setStep(1);
        return;
      }
      setFormErrors([]);
    }
    setStep(targetStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleResetSession(confirmFirst = true) {
    if (
      confirmFirst &&
      !window.confirm(
        "¿Deseas limpiar el formulario y comenzar una nueva consulta o planificación?"
      )
    ) {
      return;
    }
    setStudentInfo(EMPTY_STUDENT);
    setApprovedIds([]);
    setCurrentIds([]);
    setNextIds([]);
    setLookupInput("");
    setLookupNotice(null);
    setLoadedExistingRecord(false);
    setIsReadOnly(false);
    setFormErrors([]);
    setSubmitBanner(null);
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Flowchart interactions (Step 2 & Step 3)
  function handleFlowchartCardClick(course: FlowchartSlotCourse) {
    if (isReadOnly) return;
    if (course.isElectiveSlot) {
      electivesSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }

    const nextApp = new Set(approvedIds);
    const nextCur = new Set(currentIds);
    const nextPl = new Set(nextIds);

    if (step === 2) {
      if (nextApp.has(course.id)) {
        nextApp.delete(course.id);
      } else {
        nextApp.add(course.id);
        nextCur.delete(course.id);
        if (autoPrereqs) {
          getAllAncestors(course.id).forEach((aId) => {
            nextApp.add(aId);
            nextCur.delete(aId);
          });
        }
      }
    } else if (step === 3) {
      if (nextApp.has(course.id)) return;
      if (nextCur.has(course.id)) {
        nextCur.delete(course.id);
      } else {
        nextCur.add(course.id);
      }
    }

    applySelectionSets(nextApp, nextCur, nextPl);
  }

  function handleToggleElectiveInFlowchart(electiveId: string) {
    if (isReadOnly) return;
    const nextApp = new Set(approvedIds);
    const nextCur = new Set(currentIds);
    const nextPl = new Set(nextIds);

    if (step === 2) {
      if (nextApp.has(electiveId)) {
        nextApp.delete(electiveId);
      } else {
        nextApp.add(electiveId);
        nextCur.delete(electiveId);
        if (autoPrereqs) {
          getAllAncestors(electiveId).forEach((aId) => {
            nextApp.add(aId);
            nextCur.delete(aId);
          });
        }
      }
    } else if (step === 3) {
      if (nextApp.has(electiveId)) return;
      if (nextCur.has(electiveId)) {
        nextCur.delete(electiveId);
      } else {
        nextCur.add(electiveId);
      }
    }

    applySelectionSets(nextApp, nextCur, nextPl);
  }

  function handleToggleWholeSemester(sem: number) {
    if (isReadOnly) return;
    const semCourses = ELECTRICA_COURSES.filter((c) => c.semester === sem);
    const nextApp = new Set(approvedIds);
    const nextCur = new Set(currentIds);
    const nextPl = new Set(nextIds);

    if (step === 2) {
      const allApproved = semCourses.every((c) => nextApp.has(c.id));
      for (const c of semCourses) {
        if (allApproved) {
          nextApp.delete(c.id);
        } else {
          nextApp.add(c.id);
          nextCur.delete(c.id);
        }
      }
    } else if (step === 3) {
      const eligible = semCourses.filter((c) => !nextApp.has(c.id));
      const allCurrent =
        eligible.length > 0 && eligible.every((c) => nextCur.has(c.id));
      for (const c of eligible) {
        if (allCurrent) nextCur.delete(c.id);
        else nextCur.add(c.id);
      }
    }

    applySelectionSets(nextApp, nextCur, nextPl);
  }

  function handleClearCurrentStep() {
    if (isReadOnly) return;
    if (step === 2) {
      applySelectionSets(new Set(), new Set(currentIds), new Set(nextIds));
    } else if (step === 3) {
      applySelectionSets(new Set(approvedIds), new Set(), new Set(nextIds));
    } else if (step === 4) {
      setNextIds([]);
    }
  }

  function handleToggleNextCourse(itemId: string) {
    if (isReadOnly) return;
    const item = ELECTRICA_ITEM_MAP[itemId];
    if (!item) return;

    const nextPl = new Set(nextIds);
    if (nextPl.has(itemId)) {
      nextPl.delete(itemId);
    } else if (canTakeInNext(item, approvedSet, currentSet, projectedBaseUC)) {
      nextPl.add(itemId);
    }
    setNextIds(Array.from(nextPl));
  }

  // Step 4 available courses
  const availableObligatoryBySem = useMemo(() => {
    const avail = ELECTRICA_COURSES.filter((c) =>
      canTakeInNext(c, approvedSet, currentSet, projectedBaseUC)
    );
    const grouped: Record<number, ElectricaCourseItem[]> = {};
    for (const c of avail) {
      if (!grouped[c.semester]) grouped[c.semester] = [];
      grouped[c.semester].push(c);
    }
    return grouped;
  }, [approvedSet, currentSet, projectedBaseUC, canTakeInNext]);

  const availableElectives = useMemo(
    () =>
      ELECTRICA_ELECTIVES.filter((e) =>
        canTakeInNext(e, approvedSet, currentSet, projectedBaseUC)
      ),
    [approvedSet, currentSet, projectedBaseUC, canTakeInNext]
  );

  // Active electives assigned to flowchart slots IX-1..X-2
  const activeElectivesForSlots = useMemo(
    () => [
      ...ELECTRICA_ELECTIVES.filter((e) => approvedSet.has(e.id)).map((e) => ({
        ...e,
        status: "approved" as const,
      })),
      ...ELECTRICA_ELECTIVES.filter((e) => currentSet.has(e.id)).map((e) => ({
        ...e,
        status: "current" as const,
      })),
    ],
    [approvedSet, currentSet]
  );

  // Step 5 derived items
  const reportItems = useMemo(() => {
    const approvedItems: ElectricaCurriculumItem[] = [
      ...ELECTRICA_COURSES.filter((c) => approvedSet.has(c.id)),
      ...ELECTRICA_ELECTIVES.filter((e) => approvedSet.has(e.id)),
    ];
    const currentItems: ElectricaCurriculumItem[] = [
      ...ELECTRICA_COURSES.filter((c) => currentSet.has(c.id)),
      ...ELECTRICA_ELECTIVES.filter((e) => currentSet.has(e.id)),
    ];
    const nextItems: ElectricaCurriculumItem[] = [
      ...ELECTRICA_COURSES.filter((c) => nextSet.has(c.id)),
      ...ELECTRICA_ELECTIVES.filter((e) => nextSet.has(e.id)),
    ];

    const totalRegular = 50;
    const appReg = approvedItems.filter((c) => !c.isSpecialCommunity).length;
    const curReg = currentItems.filter((c) => !c.isSpecialCommunity).length;
    const nxtReg = nextItems.filter((c) => !c.isSpecialCommunity).length;

    const pctApproved = Math.min(100, Math.round((appReg / totalRegular) * 100));
    const pctWithCurrent = Math.min(
      100,
      Math.round(((appReg + curReg) / totalRegular) * 100)
    );
    const pctWithNext = Math.min(
      100,
      Math.round(((appReg + curReg + nxtReg) / totalRegular) * 100)
    );

    return {
      approvedItems,
      currentItems,
      nextItems,
      appReg,
      curReg,
      nxtReg,
      pctApproved,
      pctWithCurrent,
      pctWithNext,
    };
  }, [approvedSet, currentSet, nextSet]);

  async function handleSubmitCensus() {
    if (isReadOnly) return;
    const { valid, normalized, errors } = validateStudentInfo(studentInfo);
    setStudentInfo(normalized);
    if (!valid) {
      setFormErrors(errors);
      setStep(1);
      return;
    }

    setSubmitting(true);
    setSubmitBanner(null);

    try {
      const res = await fetch("/api/electrica/censo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          estudiante: normalized,
          approvedIds,
          currentIds,
          nextIds,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        updated?: boolean;
        cedula?: string;
        error?: string;
        code?: string;
      };

      if (!res.ok || !data.ok) {
        if (data.code === "EDIT_DISABLED") {
          setAllowEdit(false);
          setIsReadOnly(true);
        }
        setSubmitBanner({
          type: "error",
          title: "No se pudo registrar la planificación",
          detail: data.error || "Error inesperado al guardar en el servidor.",
        });
        return;
      }

      // Ensure zero residual localStorage after sending
      try {
        window.localStorage.removeItem("ula_ie_planificacion_v3");
        window.localStorage.removeItem("ula_ie_censo_registros_v1");
      } catch {
        // noop
      }

      setLoadedExistingRecord(true);
      setSubmitBanner({
        type: "success",
        title: data.updated
          ? "¡Planificación actualizada en la base de datos del Censo!"
          : "¡Planificación registrada exitosamente en el Censo de Ingeniería Eléctrica!",
        detail: `El expediente de ${normalized.nombre} (${data.cedula || normalized.cedula}) quedó guardado de forma segura en SQLite. No se conservan copias locales en tu navegador; podrás consultar o modificar tus datos nuevamente ingresando tu cédula mientras la edición esté habilitada.`,
      });
    } catch {
      setSubmitBanner({
        type: "error",
        title: "Error de conexión",
        detail: "No se pudo contactar al servidor. Verifica tu conexión e inténtalo nuevamente.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopySummary() {
    const lines = [
      "PLANIFICACIÓN ACADÉMICA - INGENIERÍA ELÉCTRICA ULA",
      `Estudiante: ${studentInfo.nombre}`,
      `Cédula: ${studentInfo.cedula} | Semestre Cursante: ${studentInfo.semestre}`,
      `Correo: ${studentInfo.correo} | Teléfono: ${studentInfo.telefono}`,
      "----------------------------------------",
      `U.C. Aprobadas: ${approvedUC} U.C. (${reportItems.appReg}/50 mat. - ${reportItems.pctApproved}%)`,
      `U.C. Cursando Actual: ${currentUC} U.C.`,
      `U.C. Solicitadas Próximo Semestre: ${nextUC} U.C.`,
      "----------------------------------------",
      `MATERIAS Y ELECTIVAS SOLICITADAS PRÓXIMO SEMESTRE (${reportItems.nextItems.length}):`,
      ...(reportItems.nextItems.length > 0
        ? reportItems.nextItems.map((m, i) => `${i + 1}. ${m.name}`)
        : ["(Ninguna seleccionada)"]),
      "----------------------------------------",
      `MATERIAS EN CURSO ACTUAL (${reportItems.currentItems.length}):`,
      reportItems.currentItems.map((m) => m.name).join(", ") || "(Ninguna)",
    ];

    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    });
  }

  const indSCStatus = approvedSet.has("indsc")
    ? "Aprobada"
    : currentSet.has("indsc")
      ? "Cursando"
      : nextSet.has("indsc")
        ? "Solicitada"
        : "Pendiente";

  const servComStatus = approvedSet.has("servcom")
    ? "Aprobado"
    : currentSet.has("servcom")
      ? "Cursando"
      : nextSet.has("servcom")
        ? "Solicitado"
        : "Pendiente";

  const pctApprovedBar = Math.min(100, Math.round((approvedRegularCount / 50) * 100));
  const pctCurrentBar = Math.min(
    100 - pctApprovedBar,
    Math.round((currentIds.length / 50) * 100)
  );
  const pctNextBar = Math.min(
    100 - pctApprovedBar - pctCurrentBar,
    Math.round((nextIds.length / 50) * 100)
  );

  const cedulaValid = isValidCedulaFormat(studentInfo.cedula);

  const STEPS = [
    { num: 1, label: "Datos del Estudiante" },
    { num: 2, label: "Materias Vistas" },
    { num: 3, label: "Materias Cursando" },
    { num: 4, label: "Proyección Próx. Semestre" },
    { num: 5, label: "Reporte Final" },
  ];

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F4F7FB]">
      {/* Native IngeULA Page Section Header (NOT a second navbar) */}
      <section className="no-print border-b border-slate-200 bg-[#001A4D] text-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/escuelas/electrica"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-blue-200 transition-colors hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Escuela de Ingeniería Eléctrica
                </Link>
                <span className="text-blue-400/60">·</span>
                <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-400/30">
                  <ClipboardList className="h-3 w-3" />
                  Censo EIE
                </span>
                {!allowEdit && (
                  <span className="inline-flex items-center gap-1 rounded-sm bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-200 ring-1 ring-amber-400/30">
                    <Lock className="h-3 w-3" />
                    Edición restringida
                  </span>
                )}
              </div>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Planificación Académica y Proyección de Semestre
              </h1>
              <p className="mt-1 text-xs text-blue-100/80 sm:text-sm">
                Flujograma interactivo de prelaciones y registro oficial en la base de datos de Ingeniería Eléctrica.
              </p>
            </div>

            {/* Live Progress Strip */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-sm border border-white/15 bg-white/10 px-3 py-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-200">
                  Aprobadas
                </span>
                <div className="mt-0.5 flex items-baseline gap-1 font-mono">
                  <span className="text-base font-extrabold text-emerald-300">
                    {approvedUC}
                  </span>
                  <span className="text-[11px] text-blue-200">
                    UC ({approvedRegularCount}/50)
                  </span>
                </div>
              </div>
              <div className="rounded-sm border border-white/15 bg-white/10 px-3 py-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-200">
                  Cursando
                </span>
                <div className="mt-0.5 flex items-baseline gap-1 font-mono">
                  <span className="text-base font-extrabold text-sky-300">
                    {currentUC}
                  </span>
                  <span className="text-[11px] text-blue-200">
                    UC ({currentIds.length})
                  </span>
                </div>
              </div>
              <div className="rounded-sm border border-white/15 bg-white/10 px-3 py-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-200">
                  Próx. Sem.
                </span>
                <div className="mt-0.5 flex items-baseline gap-1 font-mono">
                  <span className="text-base font-extrabold text-violet-300">
                    {nextUC}
                  </span>
                  <span className="text-[11px] text-blue-200">
                    UC ({nextIds.length})
                  </span>
                </div>
              </div>
              <div className="rounded-sm border border-white/15 bg-white/10 px-3 py-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                    Avance
                  </span>
                  <span className="font-mono text-xs font-extrabold text-emerald-300">
                    {pctApprovedBar}%
                  </span>
                </div>
                <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${pctApprovedBar}%` }}
                  />
                  <div
                    className="h-full bg-sky-400 transition-all"
                    style={{ width: `${pctCurrentBar}%` }}
                  />
                  <div
                    className="h-full bg-violet-400 transition-all"
                    style={{ width: `${pctNextBar}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Native 5-Step Stepper Sub-bar */}
        <div className="border-t border-white/10 bg-[#00143D]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-2.5 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div className="flex w-full items-center gap-1.5 overflow-x-auto pb-1 md:w-auto md:pb-0">
              {STEPS.map((s, idx) => {
                const isActive = step === s.num;
                const isPast = step > s.num;
                const lockedStep = isReadOnly && s.num !== 5;
                return (
                  <div key={s.num} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={lockedStep}
                      onClick={() => tryGoToStep(s.num)}
                      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-bold transition-colors ${
                        isActive
                          ? "bg-[#0039A6] text-white shadow-sm"
                          : lockedStep
                            ? "cursor-not-allowed bg-white/5 text-slate-500"
                            : isPast
                              ? "border border-emerald-500/40 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60"
                              : "border border-white/15 bg-white/5 text-blue-100/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-extrabold ${
                          isActive
                            ? "bg-white text-[#0039A6]"
                            : isPast
                              ? "bg-emerald-400 text-[#00143D]"
                              : "bg-white/15 text-blue-100"
                        }`}
                      >
                        {s.num}
                      </span>
                      <span>{s.label}</span>
                    </button>
                    {idx < STEPS.length - 1 && (
                      <span className="text-xs text-blue-300/40">›</span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 self-end md:self-auto">
              {studentInfo.nombre && studentInfo.cedula && (
                <div className="hidden items-center gap-2 rounded-sm border border-white/15 bg-white/10 px-3 py-1 text-xs text-blue-100 xl:flex">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="font-semibold">
                    {studentInfo.nombre.split(" ").slice(0, 2).join(" ")}
                  </span>
                  <span className="font-mono font-bold text-blue-200">
                    {studentInfo.cedula}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => handleResetSession(true)}
                className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-blue-100 transition-colors hover:border-red-400/60 hover:bg-red-950/50 hover:text-red-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== PASO 1: DATOS + CONSULTA POR CÉDULA ==================== */}
      {step === 1 && (
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          {/* Consulta / Edición por Cédula desde SQLite */}
          <div className="mb-6 overflow-hidden rounded-md border border-[#0039A6]/25 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-[#EBF2FF]/60 px-6 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#001A4D]">
                  <UserCheck className="h-4 w-4 text-[#0039A6]" />
                  ¿Ya enviaste tu planificación antes? Consúltala con tu cédula
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                    allowEdit
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {allowEdit ? (
                    <>
                      <Sparkles className="h-3 w-3" />
                      Edición habilitada
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3" />
                      Solo consulta (edición bloqueada)
                    </>
                  )}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Los datos se consultan directamente desde la base de datos de la escuela
                (no se almacenan en tu navegador).{" "}
                {allowEdit
                  ? "Ingresa tu cédula para cargar tus materias y modificarlas."
                  : "Ingresa tu cédula para ver o imprimir tu reporte enviado."}
              </p>
            </div>

            <form
              onSubmit={handleCedulaLookup}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value.toUpperCase())}
                  onBlur={() => {
                    if (lookupInput.trim()) {
                      setLookupInput(normalizeCedula(lookupInput));
                    }
                  }}
                  placeholder="Ingresa tu cédula (ej. V027709713)"
                  maxLength={12}
                  className="w-full rounded-sm border border-slate-300 py-2.5 pl-9 pr-3 font-mono text-sm font-bold uppercase text-slate-900 focus:border-[#0039A6] focus:outline-none focus:ring-2 focus:ring-[#0039A6]/15"
                />
              </div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#0039A6] px-5 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#002B7F] disabled:opacity-60"
              >
                {lookupLoading ? "Consultando..." : "Buscar mi Registro"}
              </button>
            </form>

            {lookupNotice && (
              <div
                className={`mx-5 mb-5 flex items-start gap-2.5 rounded-sm border px-4 py-3 text-xs font-medium ${
                  lookupNotice.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : lookupNotice.type === "warning"
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : lookupNotice.type === "error"
                        ? "border-red-200 bg-red-50 text-red-800"
                        : "border-blue-200 bg-blue-50 text-blue-900"
                }`}
              >
                {lookupNotice.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{lookupNotice.text}</span>
              </div>
            )}
          </div>

          {/* Formulario Principal Paso 1 */}
          <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-md">
            <div className="border-b border-slate-100 bg-[#001A4D] px-6 py-6 text-white sm:px-8">
              <span className="inline-block rounded-sm bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-200">
                Paso 1 de 5 · {loadedExistingRecord ? "Editando Expediente" : "Registro Académico"}
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
                Datos del Estudiante
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-blue-100/85 sm:text-sm">
                Completa tu información personal para registrar tus materias aprobadas, en
                curso y tu solicitud del próximo semestre.
              </p>
            </div>

            <form onSubmit={handleStep1Submit} className="space-y-5 p-6 sm:p-8" noValidate>
              {formErrors.length > 0 && (
                <div className="space-y-1 rounded-sm border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
                  {formErrors.map((err) => (
                    <div key={err}>• {err}</div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="input-nombre"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Nombres y Apellidos <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="input-nombre"
                    type="text"
                    required
                    value={studentInfo.nombre}
                    onChange={(e) =>
                      setStudentInfo((prev) => ({ ...prev, nombre: e.target.value }))
                    }
                    placeholder="Ej. María Gabriela Briceño"
                    className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#0039A6] focus:outline-none focus:ring-2 focus:ring-[#0039A6]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="input-cedula"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Cédula de Identidad <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="input-cedula"
                      type="text"
                      required
                      maxLength={12}
                      value={studentInfo.cedula}
                      onChange={(e) => {
                        setLoadedExistingRecord(false);
                        setStudentInfo((prev) => ({
                          ...prev,
                          cedula: e.target.value.toUpperCase(),
                        }));
                      }}
                      onBlur={() => {
                        if (studentInfo.cedula.trim()) {
                          setStudentInfo((prev) => ({
                            ...prev,
                            cedula: normalizeCedula(prev.cedula),
                          }));
                        }
                      }}
                      placeholder="V027709713"
                      className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 pr-24 font-mono text-sm font-bold uppercase text-slate-900 focus:border-[#0039A6] focus:outline-none focus:ring-2 focus:ring-[#0039A6]/15"
                    />
                    <span
                      className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm px-2 py-0.5 text-[10px] font-bold ${
                        cedulaValid
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {cedulaValid ? "✓ Válida" : "V0..."}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Formato: <strong className="font-mono text-slate-700">V027709713</strong>{" "}
                    (con un <strong className="font-mono">0</strong> antes del número).
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="input-semestre"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Semestre Cursante <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="input-semestre"
                    required
                    value={studentInfo.semestre}
                    onChange={(e) =>
                      setStudentInfo((prev) => ({ ...prev, semestre: e.target.value }))
                    }
                    className="w-full rounded-sm border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#0039A6] focus:outline-none focus:ring-2 focus:ring-[#0039A6]/15"
                  >
                    <option value="">Selecciona tu semestre actual...</option>
                    {VALID_SEMESTERS.map((sem, idx) => (
                      <option key={sem} value={sem}>
                        Semestre {sem} ({idx + 1}º Semestre)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="input-correo"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Correo Electrónico <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="input-correo"
                    type="email"
                    required
                    value={studentInfo.correo}
                    onChange={(e) =>
                      setStudentInfo((prev) => ({ ...prev, correo: e.target.value }))
                    }
                    placeholder="estudiante@ula.ve"
                    className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#0039A6] focus:outline-none focus:ring-2 focus:ring-[#0039A6]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="input-telefono"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Teléfono (WhatsApp / Móvil) <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="input-telefono"
                    type="tel"
                    required
                    value={studentInfo.telefono}
                    onChange={(e) =>
                      setStudentInfo((prev) => ({ ...prev, telefono: e.target.value }))
                    }
                    placeholder="Ej. 0414-1234567"
                    className="w-full rounded-sm border border-slate-300 px-3.5 py-2.5 font-mono text-sm font-medium text-slate-900 focus:border-[#0039A6] focus:outline-none focus:ring-2 focus:ring-[#0039A6]/15"
                  />
                </div>
              </div>

              <div className="rounded-sm border border-[#0039A6]/20 bg-[#EBF2FF]/60 p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#001A4D]">
                  ¿Cómo funciona la planificación?
                </h3>
                <ol className="mt-2 list-inside list-decimal space-y-1 text-xs text-slate-700">
                  <li>
                    <strong>Paso 2 (Materias Vistas):</strong> Marca las asignaturas y
                    electivas ya aprobadas en el flujograma interactivo.
                  </li>
                  <li>
                    <strong>Paso 3 (Materias Cursando):</strong> Marca las asignaturas que
                    estás viendo en el semestre actual.
                  </li>
                  <li>
                    <strong>Paso 4 (Proyección):</strong> Selecciona únicamente las
                    materias y electivas habilitadas por tus prelaciones para el próximo
                    semestre.
                  </li>
                  <li>
                    <strong>Paso 5 (Reporte y Registro):</strong> Guarda tu planificación
                    en la base de datos y descarga/imprime tu reporte en PDF.
                  </li>
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                {loadedExistingRecord && (
                  <button
                    type="button"
                    onClick={() => tryGoToStep(5)}
                    className="rounded-sm border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#0039A6] hover:text-[#0039A6]"
                  >
                    Ir directo al Reporte
                  </button>
                )}
                <button
                  type="submit"
                  disabled={checkingStep1}
                  className="inline-flex items-center gap-2 rounded-sm bg-[#0039A6] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#002B7F] disabled:opacity-60"
                >
                  <span>
                    {checkingStep1
                      ? "Verificando cédula..."
                      : "Continuar al Paso 2: Materias Vistas"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== PASOS 2 Y 3: FLUJOGRAMA INTERACTIVO ==================== */}
      {(step === 2 || step === 3) && (
        <div className="flex flex-col">
          {/* Banner de instrucciones del paso */}
          <div className="border-b border-slate-200 bg-white px-4 py-3.5 shadow-2xs">
            <div className="mx-auto flex max-w-[1860px] flex-col items-start justify-between gap-3 lg:flex-row lg:items-center">
              <div className="flex items-start gap-3 sm:items-center">
                <span
                  className={`shrink-0 rounded-sm border px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider ${
                    step === 2
                      ? "border-emerald-300 bg-emerald-100 text-emerald-800"
                      : "border-blue-300 bg-blue-100 text-blue-800"
                  }`}
                >
                  {step === 2 ? "Paso 2 de 5 · Materias Vistas" : "Paso 3 de 5 · Semestre Actual"}
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-[#001A4D] sm:text-base">
                    {step === 2
                      ? "Presiona las materias que YA VISTE (Aprobadas)"
                      : "Presiona las materias que ESTÁS CURSANDO actualmente"}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {step === 2
                      ? "Haz clic en cada asignatura aprobada. Si ya aprobaste alguna Electiva, selecciónala abajo en el catálogo por Departamento."
                      : "Las materias ya aprobadas aparecen tachadas en verde. Selecciona las que cursas este semestre."}
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-wrap items-center justify-between gap-2 lg:w-auto lg:justify-end">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      electivesSectionRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      })
                    }
                    className="rounded-sm border border-amber-300 bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950 transition-colors hover:bg-amber-200"
                  >
                    Ver Electivas por Dpto. ↓
                  </button>
                  {step === 2 && (
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-slate-300 bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">
                      <input
                        type="checkbox"
                        checked={autoPrereqs}
                        onChange={(e) => setAutoPrereqs(e.target.checked)}
                        className="rounded text-emerald-600"
                      />
                      <span>Auto-marcar prelaciones</span>
                    </label>
                  )}
                  <button
                    type="button"
                    onClick={handleClearCurrentStep}
                    className="rounded-sm border border-slate-300 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                  >
                    Limpiar paso
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => tryGoToStep(step - 1)}
                    className="rounded-sm bg-slate-200 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-300"
                  >
                    ← Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => tryGoToStep(step + 1)}
                    className={`inline-flex items-center gap-1.5 rounded-sm px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors ${
                      step === 2
                        ? "bg-[#0039A6] hover:bg-[#002B7F]"
                        : "bg-violet-600 hover:bg-violet-700"
                    }`}
                  >
                    <span>
                      {step === 2
                        ? "Continuar a Paso 3: Cursando"
                        : "Ver Disponibles (Paso 4)"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Flujograma de 10 Semestres + Catálogo de Electivas */}
          <div className="space-y-8 overflow-x-auto p-4 sm:p-6">
            <div
              ref={canvasRef}
              className="relative mx-auto min-w-[1440px] max-w-[1860px] pb-4"
            >
              {/* Capa SVG de Conectores */}
              <svg
                width={svgSize.width}
                height={svgSize.height}
                className="pointer-events-none absolute inset-0 z-10 h-full w-full"
              >
                <defs>
                  <marker
                    id="censo-arrow-default"
                    markerWidth="6"
                    markerHeight="6"
                    refX="5"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0,0 L6,3 L0,6 Z" fill="#cbd5e1" />
                  </marker>
                  <marker
                    id="censo-arrow-prereq"
                    markerWidth="7"
                    markerHeight="7"
                    refX="6"
                    refY="3.5"
                    orient="auto"
                  >
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#ea580c" />
                  </marker>
                  <marker
                    id="censo-arrow-unlock"
                    markerWidth="7"
                    markerHeight="7"
                    refX="6"
                    refY="3.5"
                    orient="auto"
                  >
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="#059669" />
                  </marker>
                </defs>
                {svgLines.map((line) => (
                  <path
                    key={line.key}
                    d={line.d}
                    fill="none"
                    stroke={
                      line.kind === "prereq"
                        ? "#ea580c"
                        : line.kind === "unlock"
                          ? "#059669"
                          : "#cbd5e1"
                    }
                    strokeWidth={line.kind === "default" ? 1.3 : 3}
                    opacity={line.kind === "default" ? 0.45 : 1}
                    strokeDasharray={line.kind === "default" ? undefined : "8 4"}
                    markerEnd={
                      line.kind === "prereq"
                        ? "url(#censo-arrow-prereq)"
                        : line.kind === "unlock"
                          ? "url(#censo-arrow-unlock)"
                          : "url(#censo-arrow-default)"
                    }
                  />
                ))}
              </svg>

              {/* Columnas de Semestres I al X */}
              <div className="relative z-20 grid grid-cols-10 gap-3.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((sem) => {
                  const semCourses = FLOWCHART_COURSES.filter((c) => c.semester === sem);
                  const semOblig = ELECTRICA_COURSES.filter((c) => c.semester === sem);
                  const semUC = semCourses.reduce((acc, c) => acc + c.uc, 0);
                  const allApproved =
                    semOblig.length > 0 && semOblig.every((c) => approvedSet.has(c.id));

                  return (
                    <div key={sem} className="flex flex-col gap-3">
                      <div className="flex flex-col gap-1 rounded-md border border-slate-700 bg-[#001A4D] p-2 text-center text-white shadow-xs">
                        <div className="flex items-center justify-between px-1">
                          <span className="text-sm font-extrabold tracking-widest">
                            SEM {ROMAN_NUMERALS[sem]}
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-blue-200">
                            {semUC} U.C.
                          </span>
                        </div>
                        {step === 2 ? (
                          <button
                            type="button"
                            onClick={() => handleToggleWholeSemester(sem)}
                            className={`w-full rounded px-1.5 py-1 text-[10px] font-bold transition-colors ${
                              allApproved
                                ? "bg-emerald-700 text-white hover:bg-rose-600"
                                : "bg-white/15 text-blue-100 hover:bg-emerald-600 hover:text-white"
                            }`}
                          >
                            {allApproved
                              ? `✕ Desmarcar ${ROMAN_NUMERALS[sem]}`
                              : `✓ Marcar Sem. ${ROMAN_NUMERALS[sem]}`}
                          </button>
                        ) : (
                          <div className="w-full rounded bg-white/10 px-1.5 py-1 text-[10px] font-bold text-blue-200">
                            Semestre {ROMAN_NUMERALS[sem]}
                          </div>
                        )}
                      </div>

                      {semCourses.map((course) => {
                        const assignedElective =
                          course.isElectiveSlot && course.slotIndex !== undefined
                            ? activeElectivesForSlots[course.slotIndex]
                            : null;

                        const isApproved = course.isElectiveSlot
                          ? assignedElective?.status === "approved"
                          : approvedSet.has(course.id);
                        const isCurrent = course.isElectiveSlot
                          ? assignedElective?.status === "current"
                          : currentSet.has(course.id);
                        const curriculumItem = ELECTRICA_ITEM_MAP[course.id];
                        const canCurr =
                          !course.isElectiveSlot && curriculumItem
                            ? canTakeInCurrent(curriculumItem, approvedSet, approvedUC)
                            : false;

                        let badgeText = "No vista";
                        let badgeClass = "bg-slate-100 text-slate-500 border-slate-200";
                        let statusText = "Marcar";
                        let statusClass = "bg-slate-100 text-slate-500";
                        let cardExtra = "border-slate-700 bg-white";

                        if (course.isElectiveSlot) {
                          if (assignedElective) {
                            if (assignedElective.status === "approved") {
                              badgeText = "✓ ELECTIVA VISTA";
                              badgeClass = "bg-emerald-600 text-white border-emerald-300";
                              statusText = "✓ Vista";
                              statusClass = "bg-emerald-100 text-emerald-800";
                              cardExtra = "censo-slash border-emerald-600 bg-emerald-50";
                            } else {
                              badgeText = "● ELECTIVA EN CURSO";
                              badgeClass = "bg-blue-600 text-white border-blue-400";
                              statusText = "● Curso";
                              statusClass = "bg-blue-100 text-blue-900";
                              cardExtra = "border-blue-600 bg-blue-50 ring-2 ring-blue-500/25";
                            }
                          } else {
                            badgeText = "Elegir abajo";
                            badgeClass = "bg-amber-100 text-amber-900 border-amber-300";
                            statusText = "Catálogo ↓";
                            statusClass = "bg-amber-50 text-amber-800";
                            cardExtra = "border-amber-600 bg-white";
                          }
                        } else if (step === 2) {
                          if (isApproved) {
                            badgeText = "✓ YA VISTA";
                            badgeClass = "bg-emerald-600 text-white border-emerald-300";
                            statusText = "✓ Vista";
                            statusClass = "bg-emerald-100 text-emerald-800";
                            cardExtra = "censo-slash border-emerald-600 bg-emerald-50";
                          } else if (canCurr) {
                            badgeText = "Habilitada";
                            badgeClass = "bg-amber-100 text-amber-900 border-amber-300";
                            statusText = "Marcar";
                            statusClass = "bg-amber-50 text-amber-800";
                          }
                        } else {
                          if (isApproved) {
                            badgeText = "✓ YA VISTA (PASO 2)";
                            badgeClass = "bg-emerald-700 text-white border-emerald-300";
                            statusText = "Aprobada";
                            statusClass = "bg-emerald-100 text-emerald-800";
                            cardExtra =
                              "censo-slash border-emerald-600 bg-emerald-50 opacity-45 cursor-not-allowed";
                          } else if (isCurrent) {
                            badgeText = "● CURSANDO";
                            badgeClass = "bg-blue-600 text-white border-blue-400";
                            statusText = "● En Curso";
                            statusClass = "bg-blue-100 text-blue-900";
                            cardExtra = "border-blue-600 bg-blue-50 ring-2 ring-blue-500/25";
                          } else if (canCurr) {
                            badgeText = "Disponible";
                            badgeClass = "bg-amber-100 text-amber-900 border-amber-300";
                            statusText = "+ Cursar";
                            statusClass = "bg-amber-50 text-amber-900";
                          } else {
                            badgeText = "Sin Prelación";
                            badgeClass = "bg-slate-100 text-slate-400 border-slate-200";
                            statusText = "🔒 Bloq.";
                            statusClass = "bg-slate-100 text-slate-400";
                          }
                        }

                        return (
                          <div key={course.id} className="relative flex flex-col">
                            {course.ucReq > 0 && (
                              <div className="mb-1 self-start rounded border border-amber-400 bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                                ⚡ Req: {course.ucReq} U.C.
                              </div>
                            )}

                            <div
                              ref={(el) => {
                                cardRefs.current[course.id] = el;
                              }}
                              onClick={() => handleFlowchartCardClick(course)}
                              onMouseEnter={() => setHoveredCourseId(course.id)}
                              onMouseLeave={() => setHoveredCourseId(null)}
                              className={`relative flex cursor-pointer select-none flex-col justify-between overflow-hidden rounded-lg border-2 shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-md ${
                                course.isSpecialCommunity ? "border-dashed" : ""
                              } ${cardExtra}`}
                            >
                              <div
                                className={`border-b px-1.5 py-0.5 text-center text-[9px] font-extrabold uppercase tracking-wider ${badgeClass}`}
                              >
                                {badgeText}
                              </div>

                              <div className="relative flex min-h-[54px] items-center justify-center p-2 text-center">
                                <span className="text-[11px] font-bold uppercase leading-tight tracking-tight text-slate-900">
                                  {assignedElective
                                    ? `Electiva: ${assignedElective.name}`
                                    : course.name}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 divide-x-2 divide-slate-700 border-t-2 border-slate-700 bg-slate-50 text-xs">
                                <div className="flex items-center justify-center px-1.5 py-1 font-mono text-[11px] font-extrabold text-slate-800">
                                  {course.uc}{" "}
                                  <span className="ml-0.5 text-[9px] font-normal text-slate-500">
                                    UC
                                  </span>
                                </div>
                                <div
                                  className={`flex items-center justify-center px-1.5 py-1 text-[10px] font-bold ${statusClass}`}
                                >
                                  {statusText}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Catálogo de Electivas por Departamento (Pasos 2 y 3) */}
            <div
              ref={electivesSectionRef}
              className="mx-auto max-w-7xl overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-col justify-between gap-2 bg-[#001A4D] px-6 py-4 text-white sm:flex-row sm:items-center">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                    Opciones de Asignaturas Electivas (4 U.C. c/u)
                  </span>
                  <h3 className="text-base font-extrabold">
                    {step === 2
                      ? "Electivas Ya Vistas (Aprobadas) — Selecciona si ya aprobaste alguna"
                      : "Electivas que Estás Cursando en el Semestre Actual"}
                  </h3>
                </div>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-xs font-bold text-amber-200">
                  {ELECTRICA_ELECTIVES.filter((e) => approvedSet.has(e.id)).length} vistas •{" "}
                  {ELECTRICA_ELECTIVES.filter((e) => currentSet.has(e.id)).length} cursando (de 4)
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-3">
                {ELECTRICA_ELECTIVE_DEPARTMENTS.map((deptName) => {
                  const deptElectives = ELECTRICA_ELECTIVES.filter(
                    (e) => e.department === deptName
                  );
                  return (
                    <div
                      key={deptName}
                      className="flex flex-col overflow-hidden rounded-md border border-slate-200 bg-slate-50/60"
                    >
                      <div className="bg-slate-800 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white">
                        {deptName}
                      </div>
                      <div className="flex-1 space-y-2 p-3">
                        {deptElectives.map((elec) => {
                          const isApp = approvedSet.has(elec.id);
                          const isCurr = currentSet.has(elec.id);
                          const canCurr = canTakeInCurrent(elec, approvedSet, approvedUC);
                          const disabledStep3 = step === 3 && isApp;

                          let styleClass =
                            "border-slate-200 bg-white hover:border-slate-400";
                          let badge: React.ReactNode = (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                              Marcar
                            </span>
                          );

                          if (step === 2 && isApp) {
                            styleClass =
                              "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20";
                            badge = (
                              <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                ✓ Vista
                              </span>
                            );
                          } else if (step === 3) {
                            if (isApp) {
                              styleClass =
                                "cursor-not-allowed border-emerald-300 bg-emerald-50/70 opacity-60";
                              badge = (
                                <span className="rounded bg-emerald-700 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                  ✓ Ya Vista
                                </span>
                              );
                            } else if (isCurr) {
                              styleClass =
                                "border-blue-600 bg-blue-50 ring-2 ring-blue-500/25";
                              badge = (
                                <span className="rounded bg-blue-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                  ● Cursando
                                </span>
                              );
                            } else if (canCurr) {
                              styleClass =
                                "border-amber-300 bg-amber-50/60 hover:border-blue-500";
                              badge = (
                                <span className="rounded bg-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                                  + Disponible
                                </span>
                              );
                            } else {
                              badge = (
                                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                                  🔒 Sin Prel.
                                </span>
                              );
                            }
                          }

                          return (
                            <button
                              key={elec.id}
                              type="button"
                              disabled={disabledStep3}
                              onClick={() => handleToggleElectiveInFlowchart(elec.id)}
                              className={`flex w-full items-center justify-between gap-2 rounded-md border-2 p-2.5 text-left transition-colors ${styleClass}`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span
                                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                                    isApp || (step === 3 && isCurr)
                                      ? "border-[#0039A6] bg-[#0039A6] text-white"
                                      : "border-slate-400 bg-white text-transparent"
                                  }`}
                                >
                                  ✓
                                </span>
                                <div>
                                  <div className="text-xs font-extrabold leading-tight text-slate-900">
                                    {elec.name} ({elec.uc} U.C.)
                                  </div>
                                  <div className="mt-0.5 text-[10px] text-slate-600">
                                    Prelación: <strong>{elec.prereqLabel}</strong>
                                  </div>
                                </div>
                              </div>
                              <div className="shrink-0">{badge}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PASO 4: PROYECCIÓN PRÓXIMO SEMESTRE ==================== */}
      {step === 4 && (
        <div>
          <div className="border-b border-slate-200 bg-white px-4 py-4 shadow-2xs">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
              <div className="flex items-start gap-3 sm:items-center">
                <span className="shrink-0 rounded-sm border border-violet-300 bg-violet-100 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-800">
                  Paso 4 de 5
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#001A4D] sm:text-lg">
                    Selecciona las Materias y Electivas para el Siguiente Semestre
                  </h2>
                  <p className="text-xs text-slate-600">
                    Solo se muestran las asignaturas obligatorias y electivas habilitadas
                    por tus prelaciones aprobadas y en curso.
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-wrap items-center justify-between gap-3 lg:w-auto lg:justify-end">
                <div className="flex items-center gap-3 rounded-sm border border-violet-200 bg-violet-50 px-3.5 py-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-violet-700">
                      Carga Solicitada
                    </div>
                    <div className="font-mono text-sm font-extrabold text-violet-950">
                      {nextIds.length} materias • {nextUC} U.C.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearCurrentStep}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Limpiar
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => tryGoToStep(3)}
                    className="rounded-sm bg-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-300"
                  >
                    ← Volver a Cursando
                  </button>
                  <button
                    type="button"
                    onClick={() => tryGoToStep(5)}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <span>Generar Reporte Final</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            {/* Base U.C. Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-4">
                <div>
                  <span className="text-xs font-bold uppercase text-slate-500">
                    U.C. Ya Aprobadas (Paso 2)
                  </span>
                  <div className="mt-0.5 font-mono text-2xl font-extrabold text-emerald-600">
                    {approvedUC} U.C.
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                  {approvedRegularCount} aprob.
                </span>
              </div>

              <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white p-4">
                <div>
                  <span className="text-xs font-bold uppercase text-slate-500">
                    U.C. en Curso Actual (Paso 3)
                  </span>
                  <div className="mt-0.5 font-mono text-2xl font-extrabold text-blue-600">
                    +{currentUC} U.C.
                  </div>
                </div>
                <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-800">
                  {currentIds.length} en curso
                </span>
              </div>

              <div className="flex items-center justify-between rounded-md border border-violet-200 bg-white p-4">
                <div>
                  <span className="text-xs font-bold uppercase text-violet-700">
                    Total U.C. Proyectadas (Base)
                  </span>
                  <div className="mt-0.5 font-mono text-2xl font-extrabold text-violet-900">
                    {projectedBaseUC} U.C.
                  </div>
                </div>
                <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-800">
                  Base Prelación
                </span>
              </div>
            </div>

            {Object.keys(availableObligatoryBySem).length === 0 &&
            availableElectives.length === 0 ? (
              <div className="rounded-md border border-slate-200 bg-white p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#001A4D]">
                  No hay asignaturas adicionales disponibles para desbloquear
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
                  Con las materias marcadas como vistas y en curso, ya cubriste todas las
                  asignaturas habilitadas o completaste el pensum.
                </p>
              </div>
            ) : (
              <>
                {Object.keys(availableObligatoryBySem)
                  .sort((a, b) => Number(a) - Number(b))
                  .map((semKey) => {
                    const sem = Number(semKey);
                    const list = availableObligatoryBySem[sem];
                    return (
                      <div
                        key={sem}
                        className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-2xs"
                      >
                        <div className="flex items-center justify-between bg-[#001A4D] px-5 py-3 text-white">
                          <div className="flex items-center gap-2.5">
                            <span className="rounded border border-violet-400/40 bg-violet-500/30 px-2.5 py-0.5 text-xs font-extrabold text-violet-100">
                              SEMESTRE {ROMAN_NUMERALS[sem]}
                            </span>
                            <span className="text-xs font-medium text-blue-100">
                              {list.length}{" "}
                              {list.length === 1
                                ? "asignatura obligatoria disponible"
                                : "asignaturas obligatorias disponibles"}
                            </span>
                          </div>
                          <span className="font-mono text-xs text-blue-200/80">
                            Haz clic para seleccionar
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                          {list.map((course) => {
                            const isSelected = nextSet.has(course.id);
                            const dependsOnCurrent = course.prereqs
                              .filter((pId) => currentSet.has(pId))
                              .map((pId) => ELECTRICA_ITEM_MAP[pId]?.name)
                              .filter(Boolean);
                            const unlocksCount = getDirectUnlocksCount(course.id);

                            return (
                              <button
                                key={course.id}
                                type="button"
                                onClick={() => handleToggleNextCourse(course.id)}
                                className={`flex flex-col justify-between gap-3 rounded-md border-2 p-4 text-left transition-all ${
                                  isSelected
                                    ? "-translate-y-0.5 border-violet-600 bg-violet-50 ring-2 ring-violet-500/25"
                                    : "border-slate-200 bg-white hover:border-violet-400"
                                }`}
                              >
                                <div className="w-full space-y-2">
                                  <div className="flex items-start justify-between gap-2">
                                    <span
                                      className={`rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                                        isSelected
                                          ? "bg-violet-600 text-white"
                                          : "bg-slate-100 text-slate-700"
                                      }`}
                                    >
                                      Sem. {ROMAN_NUMERALS[course.semester]} • {course.uc} U.C.
                                    </span>
                                    <span
                                      className={`flex h-6 w-6 items-center justify-center rounded border-2 text-xs font-bold ${
                                        isSelected
                                          ? "border-violet-600 bg-violet-600 text-white"
                                          : "border-slate-300 bg-white text-transparent"
                                      }`}
                                    >
                                      ✓
                                    </span>
                                  </div>

                                  <h3 className="text-sm font-extrabold uppercase leading-snug text-slate-900">
                                    {course.name}
                                  </h3>

                                  {dependsOnCurrent.length > 0 ? (
                                    <div className="rounded border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] text-blue-900">
                                      <strong>Condicional:</strong> sujeta a aprobar{" "}
                                      <em>{dependsOnCurrent.join(", ")}</em>.
                                    </div>
                                  ) : (
                                    <div className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] text-emerald-900">
                                      ✓ Prelaciones 100% aprobadas (En Firme).
                                    </div>
                                  )}
                                </div>

                                <div className="flex w-full items-center justify-between border-t border-slate-200 pt-2.5 text-[11px] text-slate-600">
                                  <span>
                                    {unlocksCount > 0
                                      ? `Abre ${unlocksCount} mat./elec.`
                                      : "Asignatura terminal"}
                                  </span>
                                  <span
                                    className={`font-extrabold ${
                                      isSelected ? "text-violet-700" : "text-slate-700"
                                    }`}
                                  >
                                    {isSelected ? "✓ SOLICITADA" : "+ Solicitar"}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                {availableElectives.length > 0 && (
                  <div className="space-y-5 rounded-md border-2 border-amber-300/80 bg-amber-50/70 p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-2 border-b border-amber-200 pb-4 sm:flex-row sm:items-center">
                      <div>
                        <span className="rounded bg-amber-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-950">
                          Asignaturas Electivas Habilitadas (4 U.C.)
                        </span>
                        <h3 className="mt-1 text-lg font-extrabold text-[#001A4D]">
                          Selección de Electivas Disponibles por Departamento
                        </h3>
                      </div>
                      <div className="shrink-0 rounded-md border border-amber-300 bg-white px-3.5 py-2 text-right">
                        <div className="text-[10px] font-bold uppercase text-slate-500">
                          Electivas Solicitadas
                        </div>
                        <div className="font-mono text-sm font-extrabold text-violet-800">
                          {ELECTRICA_ELECTIVES.filter((e) => nextSet.has(e.id)).length}{" "}
                          seleccionadas (
                          {
                            ELECTRICA_ELECTIVES.filter(
                              (e) => approvedSet.has(e.id) || currentSet.has(e.id)
                            ).length
                          }
                          /4 previas)
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                      {ELECTRICA_ELECTIVE_DEPARTMENTS.map((deptName) => {
                        const deptAvail = availableElectives.filter(
                          (e) => e.department === deptName
                        );
                        if (deptAvail.length === 0) {
                          return (
                            <div
                              key={deptName}
                              className="rounded-md border border-slate-200 bg-white/80 p-4"
                            >
                              <h4 className="border-b border-slate-100 pb-2 text-sm font-extrabold text-slate-800">
                                {deptName}
                              </h4>
                              <p className="mt-3 text-xs italic text-slate-500">
                                No hay electivas habilitadas en este departamento aún.
                              </p>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={deptName}
                            className="flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-2xs"
                          >
                            <div className="flex items-center justify-between bg-[#001A4D] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-white">
                              <span>{deptName}</span>
                              <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                                {deptAvail.length} disp.
                              </span>
                            </div>
                            <div className="flex-1 space-y-3 p-4">
                              {deptAvail.map((elec) => {
                                const isSelected = nextSet.has(elec.id);
                                const depsInCurrent = elec.prereqs
                                  .filter((pId) => currentSet.has(pId))
                                  .map((pId) => ELECTRICA_ITEM_MAP[pId]?.name)
                                  .filter(Boolean);

                                return (
                                  <button
                                    key={elec.id}
                                    type="button"
                                    onClick={() => handleToggleNextCourse(elec.id)}
                                    className={`flex w-full items-start gap-3 rounded-md border-2 p-3 text-left transition-all ${
                                      isSelected
                                        ? "border-violet-600 bg-violet-50 ring-2 ring-violet-500/20"
                                        : "border-slate-200 bg-white hover:border-violet-400"
                                    }`}
                                  >
                                    <span
                                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 text-xs font-bold ${
                                        isSelected
                                          ? "border-violet-600 bg-violet-600 text-white"
                                          : "border-slate-400 bg-white text-transparent"
                                      }`}
                                    >
                                      ✓
                                    </span>
                                    <div className="flex-1">
                                      <div className="text-xs font-extrabold leading-snug text-slate-900">
                                        {elec.name}{" "}
                                        <span className="font-semibold text-slate-600">
                                          (Prelación: {elec.prereqLabel}) ({elec.uc} U.C.)
                                        </span>
                                      </div>
                                      {depsInCurrent.length > 0 ? (
                                        <div className="mt-1 text-[10px] font-semibold text-blue-700">
                                          • Habilitada por materia en curso:{" "}
                                          {depsInCurrent.join(", ")}
                                        </div>
                                      ) : (
                                        <div className="mt-1 text-[10px] font-semibold text-emerald-700">
                                          ✓ Prelación aprobada (En Firme)
                                        </div>
                                      )}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ==================== PASO 5: REPORTE FINAL Y ENVÍO A SQLITE ==================== */}
      {step === 5 && (
        <div>
          {/* Barra de Acciones del Reporte */}
          <div className="no-print border-b border-slate-200 bg-white px-4 py-3.5 shadow-2xs">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {!isReadOnly ? (
                  <>
                    <button
                      type="button"
                      onClick={() => tryGoToStep(4)}
                      className="rounded-sm bg-slate-200 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-300"
                    >
                      ← Modificar Materias
                    </button>
                    <button
                      type="button"
                      onClick={() => tryGoToStep(1)}
                      className="rounded-sm border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Editar Datos Personales
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleResetSession(false)}
                    className="rounded-sm border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#0039A6] hover:text-[#0039A6]"
                  >
                    ← Consultar otra Cédula
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!isReadOnly && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitCensus}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Check className="h-4 w-4" />
                    <span>
                      {submitting
                        ? "Guardando en SQLite..."
                        : loadedExistingRecord
                          ? "Actualizar Registro en Censo"
                          : "Confirmar y Registrar en Censo"}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-slate-800 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-900"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copiedSummary ? "✓ ¡Resumen Copiado!" : "Copiar Resumen"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-[#0039A6] px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#002B7F]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Imprimir / Guardar PDF</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
            {/* Aviso de solo lectura si el admin bloqueó edición */}
            {isReadOnly && (
              <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-md border-2 border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
                <div className="flex items-start gap-2.5">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <div className="font-extrabold">
                      Registro en modo solo lectura
                    </div>
                    <p className="mt-0.5">
                      Tu planificación ya está registrada en la base de datos. La
                      Coordinación de Ingeniería Eléctrica tiene deshabilitada la edición
                      en este momento, pero puedes consultar, copiar o imprimir tu reporte.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Banner de confirmación / error al enviar */}
            {submitBanner && (
              <div
                className={`no-print flex flex-wrap items-center justify-between gap-3 rounded-md border-2 p-4 text-xs ${
                  submitBanner.type === "success"
                    ? "border-emerald-400 bg-emerald-50 text-emerald-950"
                    : "border-red-300 bg-red-50 text-red-900"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {submitBanner.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  )}
                  <div>
                    <div className="text-sm font-extrabold">{submitBanner.title}</div>
                    <p className="mt-0.5">{submitBanner.detail}</p>
                  </div>
                </div>
                {submitBanner.type === "success" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleResetSession(false)}
                      className="rounded-sm border border-emerald-600 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      Finalizar y Limpiar
                    </button>
                    <Link
                      href="/escuelas/electrica"
                      className="rounded-sm bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      Volver a Ing. Eléctrica →
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Documento del Reporte */}
            <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-lg print:border-slate-300 print:shadow-none">
              <div className="border-b border-slate-800 bg-[#001A4D] p-6 text-white sm:p-8">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-md border border-blue-400/40 bg-white/10 font-bold text-blue-200">
                      <span className="text-[11px] tracking-widest">ULA</span>
                      <span className="text-base font-extrabold text-white">EIE</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-200">
                        Universidad de Los Andes • Facultad de Ingeniería
                      </div>
                      <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                        Reporte de Avance de Carrera y Solicitud de Materias
                      </h2>
                      <p className="mt-0.5 text-xs text-blue-100/80">
                        Escuela de Ingeniería Eléctrica • IngeULA
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 rounded-md border border-white/15 bg-white/10 px-3.5 py-2 text-right">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Cédula Estudiante
                    </div>
                    <div className="font-mono text-lg font-extrabold text-emerald-300">
                      {studentInfo.cedula}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-8 p-6 sm:p-8">
                {/* 1. Identificación */}
                <div className="rounded-md border border-slate-200 bg-slate-50 p-5">
                  <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    1. Datos de Identificación del Estudiante
                  </h3>
                  <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-5">
                    <div className="sm:col-span-2">
                      <span className="block text-[11px] font-bold uppercase text-slate-400">
                        Nombre y Apellido
                      </span>
                      <span className="font-extrabold text-slate-900">
                        {studentInfo.nombre}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-bold uppercase text-slate-400">
                        Cédula
                      </span>
                      <span className="font-mono font-extrabold text-[#0039A6]">
                        {studentInfo.cedula}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-bold uppercase text-slate-400">
                        Semestre Cursante
                      </span>
                      <span className="font-extrabold text-slate-900">
                        Semestre {studentInfo.semestre}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-bold uppercase text-slate-400">
                        Teléfono
                      </span>
                      <span className="font-mono font-bold text-slate-800">
                        {studentInfo.telefono}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 sm:col-span-2 lg:col-span-5">
                      <div>
                        <span className="mr-2 text-[11px] font-bold uppercase text-slate-400">
                          Correo:
                        </span>
                        <span className="font-semibold text-slate-800">
                          {studentInfo.correo}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        <strong>Servicio Comunitario:</strong> Inducción ({indSCStatus}) •
                        Servicio ({servComStatus})
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Indicadores */}
                <div className="space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    2. Resumen de Avance Académico (50 Asignaturas Regulares)
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-md border-2 border-emerald-500/40 bg-emerald-50/40 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase text-emerald-800">
                          Avance Consolidado
                        </span>
                        <span className="rounded bg-emerald-200 px-2 py-0.5 font-mono text-sm font-extrabold text-emerald-900">
                          {reportItems.pctApproved}%
                        </span>
                      </div>
                      <div className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
                        {approvedUC}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          U.C. aprobadas
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-600">
                        <strong>{reportItems.appReg}</strong> de 50 asignaturas regulares
                      </div>
                    </div>

                    <div className="rounded-md border-2 border-blue-500/40 bg-blue-50/40 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase text-blue-800">
                          Semestre Actual
                        </span>
                        <span className="rounded bg-blue-200 px-2 py-0.5 font-mono text-sm font-extrabold text-blue-900">
                          → {reportItems.pctWithCurrent}%
                        </span>
                      </div>
                      <div className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
                        +{currentUC}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          U.C. ({approvedUC + currentUC} acum.)
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-600">
                        <strong>{reportItems.curReg}</strong> asignaturas en curso
                      </div>
                    </div>

                    <div className="rounded-md border-2 border-violet-500/50 bg-violet-50/50 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase text-violet-800">
                          Solicitadas Próx. Sem.
                        </span>
                        <span className="rounded bg-violet-200 px-2 py-0.5 font-mono text-sm font-extrabold text-violet-900">
                          → {reportItems.pctWithNext}%
                        </span>
                      </div>
                      <div className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
                        +{nextUC}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          U.C. ({approvedUC + currentUC + nextUC} proy.)
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-600">
                        <strong>{reportItems.nxtReg}</strong> asignaturas solicitadas
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Tabla de Materias Solicitadas */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-violet-900">
                      3. Asignaturas y Electivas Solicitadas para el Siguiente Semestre
                    </h3>
                    <span className="rounded-full bg-violet-100 px-3 py-1 font-mono text-xs font-extrabold text-violet-900">
                      Total: {reportItems.nextItems.length} materias ({nextUC} U.C.)
                    </span>
                  </div>

                  {reportItems.nextItems.length === 0 ? (
                    <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900">
                      No seleccionaste ninguna materia para el siguiente semestre en el
                      Paso 4.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-md border border-slate-200">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="bg-[#001A4D] text-[11px] uppercase tracking-wider text-white">
                            <th className="px-4 py-2.5">#</th>
                            <th className="px-4 py-2.5">Asignatura / Electiva</th>
                            <th className="px-4 py-2.5 text-center">Ubicación / Dpto.</th>
                            <th className="px-4 py-2.5 text-center">U.C.</th>
                            <th className="px-4 py-2.5">Condición de Prelación</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {reportItems.nextItems.map((c, idx) => {
                            const deps = c.prereqs
                              .filter((pId) => currentSet.has(pId))
                              .map((pId) => ELECTRICA_ITEM_MAP[pId]?.name)
                              .filter(Boolean);
                            return (
                              <tr key={c.id} className="hover:bg-slate-50">
                                <td className="px-4 py-2.5 font-mono font-bold text-slate-500">
                                  {idx + 1}
                                </td>
                                <td className="px-4 py-2.5 font-extrabold uppercase text-slate-900">
                                  {c.name}
                                </td>
                                <td className="px-4 py-2.5 text-center font-bold text-slate-700">
                                  {c.semester !== undefined ? (
                                    `Semestre ${ROMAN_NUMERALS[c.semester]}`
                                  ) : (
                                    <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-900">
                                      Electiva · {c.department}
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-2.5 text-center font-mono font-extrabold text-violet-700">
                                  {c.uc}
                                </td>
                                <td className="px-4 py-2.5">
                                  {deps.length > 0 ? (
                                    <span className="rounded bg-blue-100 px-2 py-0.5 font-semibold text-blue-900">
                                      Condicional: {deps.join(", ")}
                                    </span>
                                  ) : (
                                    <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-900">
                                      ✓ En Firme
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2 border-violet-200 bg-violet-50 font-extrabold text-slate-900">
                            <td colSpan={3} className="px-4 py-2.5 text-right uppercase">
                              Total Unidades de Crédito Solicitadas:
                            </td>
                            <td className="px-4 py-2.5 text-center font-mono text-sm text-violet-800">
                              {nextUC} U.C.
                            </td>
                            <td className="px-4 py-2.5" />
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>

                {/* 4 y 5. Cursando y Vistas */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-900">
                        4. Cursando Actualmente ({reportItems.currentItems.length})
                      </h4>
                      <span className="font-mono text-xs font-bold text-blue-700">
                        {currentUC} U.C.
                      </span>
                    </div>
                    {reportItems.currentItems.length === 0 ? (
                      <p className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs italic text-slate-500">
                        Ninguna asignatura registrada como cursando actualmente.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-slate-50/60">
                        {reportItems.currentItems.map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center justify-between px-3.5 py-2 text-xs"
                          >
                            <div>
                              <span className="font-bold uppercase text-slate-900">
                                {c.name}
                              </span>
                              <span className="ml-1 text-[11px] text-slate-500">
                                (
                                {c.semester !== undefined
                                  ? `Sem. ${ROMAN_NUMERALS[c.semester]}`
                                  : `Electiva · ${c.department}`}
                                )
                              </span>
                            </div>
                            <span className="font-mono font-extrabold text-blue-700">
                              {c.uc} U.C.
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                        5. Ya Vistas / Aprobadas ({reportItems.approvedItems.length})
                      </h4>
                      <span className="font-mono text-xs font-bold text-emerald-700">
                        {approvedUC} U.C.
                      </span>
                    </div>
                    {reportItems.approvedItems.length === 0 ? (
                      <p className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs italic text-slate-500">
                        Ninguna asignatura registrada como aprobada previamente.
                      </p>
                    ) : (
                      <div className="flex max-h-60 flex-wrap gap-1.5 overflow-y-auto rounded-md border border-slate-200 bg-emerald-50/30 p-3">
                        {reportItems.approvedItems.map((c) => (
                          <span
                            key={c.id}
                            className="rounded border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-800"
                          >
                            <strong>
                              {c.semester !== undefined
                                ? ROMAN_NUMERALS[c.semester]
                                : "Electiva"}
                              :
                            </strong>{" "}
                            {c.name} ({c.uc} UC)
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
