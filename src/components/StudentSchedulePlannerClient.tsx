"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  MapPin,
  Printer,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  formatDateVE,
  formatHourShort,
  SCHEDULE_DAYS,
  SCHEDULE_HOURS,
} from "@/lib/horarios-catalog";
import { blocksOverlap } from "@/lib/horarios-collisions";
import type {
  AcademicPeriodOut,
  ScheduleCourseOut,
  ScheduleResponseOut,
  ScheduleSchoolOut,
} from "@/lib/horarios-db";

interface StudentSchedulePlannerClientProps {
  school: ScheduleSchoolOut;
  periods: AcademicPeriodOut[];
  initialPeriodCode: string;
  initialSchedule: ScheduleResponseOut;
  /** Optional list of all 7 schools when rendered on /planificador */
  allSchools?: ScheduleSchoolOut[];
  onSchoolChange?: (schoolId: string) => void;
  /** Compact mode when embedded inside /escuelas/[slug] */
  embedded?: boolean;
}

const COURSE_COLORS = [
  { bg: "bg-blue-50", border: "border-l-blue-600 border-blue-200", text: "text-blue-950", sub: "text-blue-700" },
  { bg: "bg-emerald-50", border: "border-l-emerald-600 border-emerald-200", text: "text-emerald-950", sub: "text-emerald-700" },
  { bg: "bg-violet-50", border: "border-l-violet-600 border-violet-200", text: "text-violet-950", sub: "text-violet-700" },
  { bg: "bg-amber-50", border: "border-l-amber-600 border-amber-200", text: "text-amber-950", sub: "text-amber-800" },
  { bg: "bg-rose-50", border: "border-l-rose-600 border-rose-200", text: "text-rose-950", sub: "text-rose-700" },
  { bg: "bg-cyan-50", border: "border-l-cyan-600 border-cyan-200", text: "text-cyan-950", sub: "text-cyan-700" },
  { bg: "bg-indigo-50", border: "border-l-indigo-600 border-indigo-200", text: "text-indigo-950", sub: "text-indigo-700" },
  { bg: "bg-teal-50", border: "border-l-teal-600 border-teal-200", text: "text-teal-950", sub: "text-teal-700" },
];

interface SelectedCourseEntry {
  course: ScheduleCourseOut;
  semesterName: string;
  semesterNum: number;
  colorIdx: number;
}

interface ConflictAlert {
  newCourseName: string;
  existingCourseName: string;
  dayLabel: string;
  startHour: number;
  endHour: number;
}

export function StudentSchedulePlannerClient({
  school,
  periods,
  initialPeriodCode,
  initialSchedule,
  allSchools,
  onSchoolChange,
  embedded = false,
}: StudentSchedulePlannerClientProps) {
  const [activeSchoolId, setActiveSchoolId] = useState<string>(school.id);
  const [periodCode, setPeriodCode] = useState<string>(initialPeriodCode);
  const [schedule, setSchedule] = useState<ScheduleResponseOut>(initialSchedule);
  const [loading, setLoading] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openSemesters, setOpenSemesters] = useState<Record<number, boolean>>({});
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showMilestones, setShowMilestones] = useState<boolean>(false);
  const [conflictModal, setConflictModal] = useState<ConflictAlert | null>(null);

  const currentSchool =
    allSchools?.find((s) => s.id === activeSchoolId) || school;
  const currentPeriod =
    periods.find((p) => p.code === periodCode) || periods[0] || null;

  // Auto-open semesters that have courses on first load / schedule change
  useEffect(() => {
    const nextOpen: Record<number, boolean> = {};
    for (const sem of schedule.semesters) {
      if (sem.courses.length > 0) {
        nextOpen[sem.semesterNum] = true;
      }
    }
    setOpenSemesters(nextOpen);
  }, [schedule]);

  async function fetchSchedule(nextSchoolId: string, nextPeriodCode: string) {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/horarios/schedules/${encodeURIComponent(
          nextSchoolId
        )}/${encodeURIComponent(nextPeriodCode)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = (await res.json()) as ScheduleResponseOut;
        setSchedule(data);
        setSelectedIds([]);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSelectSchool(nextId: string) {
    if (nextId === activeSchoolId) return;
    setActiveSchoolId(nextId);
    onSchoolChange?.(nextId);
    void fetchSchedule(nextId, periodCode);
  }

  function handleSelectPeriod(nextCode: string) {
    if (nextCode === periodCode) return;
    setPeriodCode(nextCode);
    void fetchSchedule(activeSchoolId, nextCode);
  }

  // Flat lookup of all courses in current schedule
  const courseLookup = useMemo(() => {
    const map = new Map<
      string,
      { course: ScheduleCourseOut; semesterName: string; semesterNum: number }
    >();
    for (const sem of schedule.semesters) {
      for (const c of sem.courses) {
        map.set(c.id, {
          course: c,
          semesterName: sem.name,
          semesterNum: sem.semesterNum,
        });
      }
    }
    return map;
  }, [schedule]);

  const totalCoursesInSchedule = courseLookup.size;

  const selectedEntries: SelectedCourseEntry[] = useMemo(() => {
    const list: SelectedCourseEntry[] = [];
    selectedIds.forEach((id, idx) => {
      const found = courseLookup.get(id);
      if (found) {
        list.push({ ...found, colorIdx: idx % COURSE_COLORS.length });
      }
    });
    return list;
  }, [selectedIds, courseLookup]);

  const totalWeeklyHours = useMemo(() => {
    let hrs = 0;
    for (const entry of selectedEntries) {
      for (const b of entry.course.blocks) {
        hrs += Math.max(0, b.e - b.s);
      }
    }
    return hrs;
  }, [selectedEntries]);

  function handleToggleCourse(course: ScheduleCourseOut) {
    if (selectedIds.includes(course.id)) {
      setSelectedIds((prev) => prev.filter((id) => id !== course.id));
      return;
    }

    // Check collision against already selected courses
    for (const entry of selectedEntries) {
      for (const bNew of course.blocks) {
        for (const bEx of entry.course.blocks) {
          const ov = blocksOverlap(bNew, bEx);
          if (ov) {
            const dayObj = SCHEDULE_DAYS.find((d) => d.id === ov.d);
            setConflictModal({
              newCourseName: course.name,
              existingCourseName: entry.course.name,
              dayLabel: dayObj?.label || `Día ${ov.d}`,
              startHour: ov.s,
              endHour: ov.e,
            });
            return;
          }
        }
      }
    }

    setSelectedIds((prev) => [...prev, course.id]);
  }

  // Filtered semesters for sidebar search
  const filteredSemesters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return schedule.semesters
      .map((sem) => ({
        ...sem,
        courses: q
          ? sem.courses.filter(
              (c) =>
                c.name.toLowerCase().includes(q) ||
                c.prof.toLowerCase().includes(q)
            )
          : sem.courses,
      }))
      .filter((sem) => sem.courses.length > 0);
  }, [schedule, searchQuery]);

  // Grid blocks positioned by day and hour
  const gridBlocks = useMemo(() => {
    const items: Array<{
      key: string;
      courseId: string;
      courseName: string;
      prof: string;
      loc: string;
      day: number;
      start: number;
      end: number;
      colorIdx: number;
    }> = [];

    for (const entry of selectedEntries) {
      entry.course.blocks.forEach((b, idx) => {
        items.push({
          key: `${entry.course.id}-${idx}`,
          courseId: entry.course.id,
          courseName: entry.course.name,
          prof: entry.course.prof,
          loc: b.loc,
          day: b.d,
          start: b.s,
          end: b.e,
          colorIdx: entry.colorIdx,
        });
      });
    }
    return items;
  }, [selectedEntries]);

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="no-print overflow-hidden rounded-md border border-[#0039A6]/25 bg-white shadow-sm">
        <div className="bg-[#001A4D] px-5 py-4 text-white sm:px-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-400/35">
                  <CalendarClock className="h-3 w-3" />
                  Planificador Interactivo · Activo
                </span>
                <span className="rounded-sm bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-200">
                  {totalCoursesInSchedule} materias en oferta
                </span>
              </div>
              <h2 className="mt-2 text-lg font-extrabold tracking-tight sm:text-xl">
                Planificador de Horarios — {currentSchool.name}
              </h2>
              <p className="mt-0.5 text-xs text-blue-100/80">
                Selecciona tus asignaturas en la lista para armar tu horario sin choques
                e imprimirlo o guardarlo en PDF.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={periodCode}
                onChange={(e) => handleSelectPeriod(e.target.value)}
                aria-label="Seleccionar período lectivo"
                className="rounded-sm border border-white/25 bg-[#00143D] px-3 py-2 text-xs font-bold text-white focus:border-blue-300 focus:outline-none"
              >
                {periods.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} ·{" "}
                    {p.status === "active"
                      ? "Vigente"
                      : p.status === "planning"
                        ? "Planificación"
                        : "Cerrado"}
                  </option>
                ))}
              </select>

              {currentPeriod && currentPeriod.milestones.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowMilestones((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  <CalendarDays className="h-3.5 w-3.5 text-blue-200" />
                  Calendario OREFI
                  {showMilestones ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              )}

              {activeSchoolId === "electrica" && (
                <Link
                  href="/escuelas/electrica/censo"
                  className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-400/40 bg-emerald-600/90 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-500"
                >
                  <ClipboardList className="h-3.5 w-3.5" />
                  Censo / Flujograma
                </Link>
              )}

              <button
                type="button"
                disabled={selectedEntries.length === 0}
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-sm bg-white px-3.5 py-2 text-xs font-extrabold text-[#001A4D] shadow-xs transition-colors hover:bg-blue-50 disabled:opacity-50"
              >
                <Printer className="h-3.5 w-3.5 text-[#0039A6]" />
                Imprimir / PDF
              </button>
            </div>
          </div>

          {/* Optional 7-school switcher (used on /planificador) */}
          {allSchools && allSchools.length > 1 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/15 pt-3.5">
              {allSchools.map((sc) => {
                const isActive = sc.id === activeSchoolId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectSchool(sc.id)}
                    className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-bold transition-colors ${
                      isActive
                        ? "bg-white text-[#001A4D] shadow-xs"
                        : "bg-white/10 text-blue-100 hover:bg-white/20 hover:text-white"
                    }`}
                  >
                    <span>{sc.shortName}</span>
                    {typeof sc.coursesCount === "number" && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          isActive
                            ? "bg-[#EBF2FF] text-[#0039A6]"
                            : "bg-black/20 text-blue-200"
                        }`}
                      >
                        {sc.coursesCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Collapsible OREFI Academic Milestones */}
        {showMilestones && currentPeriod && (
          <div className="border-t border-slate-200 bg-slate-50 p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#001A4D]">
                  Programación Académica OREFI — {currentPeriod.name}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Clases: {formatDateVE(currentPeriod.classesStart)} al{" "}
                  {formatDateVE(currentPeriod.classesEnd)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMilestones(false)}
                className="text-xs font-bold text-[#0039A6] hover:underline"
              >
                Ocultar
              </button>
            </div>
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
              {currentPeriod.milestones.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-sm border p-2.5 text-xs ${
                    m.highlight
                      ? "border-[#0039A6]/30 bg-[#EBF2FF]/70"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="font-mono text-[10px] font-bold text-[#0039A6]">
                    {formatDateVE(m.start)}
                    {m.end && m.end !== m.start ? ` → ${formatDateVE(m.end)}` : ""}
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-800">
                    {m.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Workspace: Course Selector + Weekly Grid */}
      <div
        className={`no-print grid gap-5 ${
          embedded ? "grid-cols-1 xl:grid-cols-12" : "grid-cols-1 lg:grid-cols-12"
        }`}
      >
        {/* Left: Available Courses List */}
        <div
          className={`flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm ${
            embedded ? "xl:col-span-4" : "lg:col-span-4"
          }`}
        >
          <div className="border-b border-slate-200 bg-slate-50 p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar materia o docente..."
                className="w-full rounded-sm border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-[#0039A6] focus:outline-none"
              />
            </div>
          </div>

          <div className="max-h-[600px] flex-1 divide-y divide-slate-200 overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Cargando oferta de {currentSchool.shortName} ({periodCode})...
              </div>
            ) : totalCoursesInSchedule === 0 ? (
              <div className="space-y-2 p-8 text-center">
                <p className="text-sm font-bold text-slate-700">
                  Sin oferta cargada para {periodCode}
                </p>
                <p className="text-xs text-slate-500">
                  La coordinación de {currentSchool.name} aún no ha publicado materias en
                  este período. Puedes cambiar de período arriba o cargarlas desde el{" "}
                  <Link href="/admin" className="font-bold text-[#0039A6] underline">
                    Panel Administrador
                  </Link>
                  .
                </p>
              </div>
            ) : filteredSemesters.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No se encontraron asignaturas que coincidan con &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              filteredSemesters.map((sem) => {
                const isOpen = openSemesters[sem.semesterNum] ?? true;
                return (
                  <div key={sem.semesterNum}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenSemesters((prev) => ({
                          ...prev,
                          [sem.semesterNum]: !isOpen,
                        }))
                      }
                      className="flex w-full items-center justify-between bg-slate-100/80 px-4 py-2.5 text-left text-xs font-extrabold uppercase tracking-wider text-[#001A4D] hover:bg-slate-200/70"
                    >
                      <span>{sem.name}</span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-600">
                        {sem.courses.length}
                        {isOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-slate-100">
                        {sem.courses.map((course) => {
                          const isSelected = selectedIds.includes(course.id);
                          return (
                            <button
                              key={course.id}
                              type="button"
                              onClick={() => handleToggleCourse(course)}
                              className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                                isSelected
                                  ? "bg-[#EBF2FF]/75"
                                  : "bg-white hover:bg-slate-50"
                              }`}
                            >
                              <span
                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                  isSelected
                                    ? "border-[#0039A6] bg-[#0039A6] text-white"
                                    : "border-slate-300 bg-white text-transparent"
                                }`}
                              >
                                <Check className="h-3 w-3" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold leading-snug text-slate-900">
                                  {course.name}
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                                  <User className="h-3 w-3 shrink-0" />
                                  <span className="truncate">{course.prof}</span>
                                </div>
                                <div className="mt-1.5 flex flex-wrap gap-1">
                                  {course.blocks.map((b, bIdx) => {
                                    const d = SCHEDULE_DAYS.find((x) => x.id === b.d);
                                    return (
                                      <span
                                        key={bIdx}
                                        className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700"
                                      >
                                        {d?.short} {b.s}-{b.e}h
                                        {b.loc ? ` · ${b.loc}` : ""}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer counter */}
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs">
            <span className="font-bold text-slate-700">
              {selectedEntries.length} materias ·{" "}
              <span className="font-mono text-[#0039A6]">{totalWeeklyHours} h/sem</span>
            </span>
            {selectedEntries.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="inline-flex items-center gap-1 rounded px-2 py-1 font-bold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Right: Interactive Weekly Grid */}
        <div
          className={`overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm ${
            embedded ? "xl:col-span-8" : "lg:col-span-8"
          }`}
        >
          <div className="overflow-x-auto">
            <div className="min-w-[660px]">
              {/* Day headers */}
              <div
                className="grid border-b border-slate-200 bg-[#001A4D] text-center text-xs font-bold uppercase tracking-wider text-white"
                style={{ gridTemplateColumns: "64px repeat(6, minmax(0, 1fr))" }}
              >
                <div className="flex items-center justify-center border-r border-white/10 py-2.5 text-[11px] text-blue-200">
                  Hora
                </div>
                {SCHEDULE_DAYS.map((day) => (
                  <div
                    key={day.id}
                    className="border-r border-white/10 py-2.5 last:border-r-0"
                  >
                    {day.label}
                  </div>
                ))}
              </div>

              {/* Grid Body */}
              <div
                className="relative grid bg-slate-200/70"
                style={{
                  gridTemplateColumns: "64px repeat(6, minmax(0, 1fr))",
                  gridTemplateRows: `repeat(${SCHEDULE_HOURS.length}, 46px)`,
                  gap: "1px",
                }}
              >
                {/* Background cells */}
                {SCHEDULE_HOURS.map((hour, rowIdx) => (
                  <div
                    key={`h-${hour}`}
                    style={{ gridColumn: 1, gridRow: rowIdx + 1 }}
                    className="flex items-center justify-center bg-slate-50 font-mono text-[10px] font-bold text-slate-500"
                  >
                    {formatHourShort(hour)}
                  </div>
                ))}

                {SCHEDULE_HOURS.map((hour, rowIdx) =>
                  SCHEDULE_DAYS.map((day, colIdx) => (
                    <div
                      key={`cell-${day.id}-${hour}`}
                      style={{ gridColumn: colIdx + 2, gridRow: rowIdx + 1 }}
                      className="bg-white"
                    />
                  ))
                )}

                {/* Selected Course Blocks */}
                {gridBlocks.map((blk) => {
                  const color = COURSE_COLORS[blk.colorIdx];
                  const rowStart = blk.start - 7 + 1;
                  const rowSpan = Math.max(1, blk.end - blk.start);
                  return (
                    <div
                      key={blk.key}
                      style={{
                        gridColumn: blk.day + 1,
                        gridRow: `${rowStart} / span ${rowSpan}`,
                      }}
                      className={`z-10 m-0.5 flex flex-col justify-between overflow-hidden rounded-sm border border-l-4 p-1.5 shadow-2xs ${color.bg} ${color.border}`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span
                          className={`line-clamp-2 text-[11px] font-extrabold leading-tight ${color.text}`}
                        >
                          {blk.courseName}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedIds((prev) =>
                              prev.filter((id) => id !== blk.courseId)
                            )
                          }
                          title="Quitar materia"
                          className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-white/70 hover:text-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <div className={`mt-1 space-y-0.5 text-[10px] ${color.sub}`}>
                        <div className="truncate font-semibold">{blk.prof}</div>
                        <div className="flex items-center justify-between gap-1 font-mono text-[9px]">
                          <span className="inline-flex items-center gap-0.5 truncate">
                            <Clock className="h-2.5 w-2.5 shrink-0" />
                            {blk.start}:00-{blk.end}:00
                          </span>
                          {blk.loc && (
                            <span className="inline-flex items-center gap-0.5 truncate font-bold">
                              <MapPin className="h-2.5 w-2.5 shrink-0" />
                              {blk.loc}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {selectedEntries.length === 0 && totalCoursesInSchedule > 0 && (
            <div className="border-t border-slate-100 bg-[#F8FAFC] px-5 py-3 text-center text-xs text-slate-500">
              Marca materias en el panel izquierdo para visualizarlas en tu horario semanal.
            </div>
          )}
        </div>
      </div>

      {/* Printable Version (Only visible on Print / Save PDF) */}
      <div className="hidden print:block">
        <div className="mb-4 border-b-2 border-[#001A4D] pb-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Universidad de Los Andes · Facultad de Ingeniería · IngeULA
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-[#001A4D]">
            Horario Preliminar — {currentSchool.name} ({periodCode})
          </h2>
          <p className="text-xs text-slate-600">
            {selectedEntries.length} asignaturas seleccionadas · {totalWeeklyHours} horas
            semanales
          </p>
        </div>

        <table className="w-full border-collapse border border-slate-400 text-[10px]">
          <thead>
            <tr className="bg-slate-200 text-slate-900">
              <th className="w-16 border border-slate-400 p-1.5">Hora</th>
              {SCHEDULE_DAYS.map((d) => (
                <th key={d.id} className="border border-slate-400 p-1.5 uppercase">
                  {d.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCHEDULE_HOURS.map((hour) => (
              <tr key={hour}>
                <td className="border border-slate-400 bg-slate-50 p-1 text-center font-mono font-bold">
                  {formatHourShort(hour)}
                </td>
                {SCHEDULE_DAYS.map((day) => {
                  const match = gridBlocks.find(
                    (b) => b.day === day.id && hour >= b.start && hour < b.end
                  );
                  return (
                    <td
                      key={day.id}
                      className={`border border-slate-400 p-1 text-center ${
                        match ? "bg-blue-50 font-semibold" : ""
                      }`}
                    >
                      {match ? (
                        <div>
                          <div className="font-bold">{match.courseName}</div>
                          <div className="text-[9px] text-slate-600">
                            {match.loc || match.prof}
                          </div>
                        </div>
                      ) : (
                        ""
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {selectedEntries.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-2 text-xs font-bold uppercase text-slate-700">
              Detalle de Materias Seleccionadas
            </h3>
            <ul className="space-y-1 text-xs">
              {selectedEntries.map((e) => (
                <li key={e.course.id}>
                  <strong>{e.course.name}</strong> ({e.semesterName}) — Prof.{" "}
                  {e.course.prof}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Collision Warning Modal */}
      {conflictModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-lg font-extrabold text-slate-900">
              Choque de Horario Detectado
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              <strong className="text-slate-900">{conflictModal.newCourseName}</strong>{" "}
              choca con{" "}
              <strong className="text-red-700">{conflictModal.existingCourseName}</strong>{" "}
              el día <strong>{conflictModal.dayLabel}</strong> entre las{" "}
              <strong className="font-mono">
                {conflictModal.startHour}:00 y {conflictModal.endHour}:00
              </strong>
              .
            </p>
            <button
              type="button"
              onClick={() => setConflictModal(null)}
              className="mt-5 w-full rounded-sm bg-[#001A4D] py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0039A6]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
