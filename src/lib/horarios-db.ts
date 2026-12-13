import type Database from "better-sqlite3";
import { getSqlite, readDatabase } from "./db";
import {
  computeSchoolAudit,
  evaluateCourseConflicts,
  SCHEDULE_ROMAN,
  type ScheduleBlock,
  type ScheduleCourseWithBlocks,
} from "./horarios-collisions";
import {
  INITIAL_ACADEMIC_PERIODS,
  INITIAL_ELECTRICA_A2026_COURSES,
  INITIAL_SCHEDULE_SCHOOLS,
} from "./horarios-seed";

export type PeriodStatus = "planning" | "active" | "closed";

export interface ScheduleSchoolOut {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  semestersCount: number;
  hasFlowchart: boolean;
  coursesCount?: number;
}

export interface PeriodMilestoneOut {
  id?: number;
  desc: string;
  start: string;
  end: string;
  highlight: boolean;
}

export interface AcademicPeriodOut {
  code: string;
  name: string;
  status: PeriodStatus;
  planningStart: string;
  planningEnd: string;
  classesStart: string;
  classesEnd: string;
  createdAt: string;
  milestones: PeriodMilestoneOut[];
}

export interface ScheduleCourseOut {
  id: string;
  name: string;
  prof: string;
  blocks: ScheduleBlock[];
}

export interface SemesterGroupOut {
  name: string;
  semesterNum: number;
  courses: ScheduleCourseOut[];
}

export interface ScheduleResponseOut {
  schoolId: string;
  periodCode: string;
  semesters: SemesterGroupOut[];
}

export interface SchoolMonitorOut {
  schoolId: string;
  schoolName: string;
  shortName: string;
  icon: string;
  color: string;
  semestersCount: number;
  totalCourses: number;
  activeSemesters: number;
  criticalCollisions: number;
  activeSecretaries: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __ingeulaHorariosReadyPath: string | undefined;
}

const SCHOOL_ORDER: Record<string, number> = {
  electrica: 0,
  mecanica: 1,
  civil: 2,
  sistemas: 3,
  geologica: 4,
  quimica: 5,
  basica: 6,
};

function initHorariosSchemaAndSeed(sqlite: Database.Database): void {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS schedule_schools (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'fa-school',
      color TEXT NOT NULL DEFAULT '#003366',
      semesters_count INTEGER NOT NULL DEFAULT 10,
      has_flowchart INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS academic_periods (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'active', 'closed')),
      planning_start TEXT NOT NULL DEFAULT '',
      planning_end TEXT NOT NULL DEFAULT '',
      classes_start TEXT NOT NULL DEFAULT '',
      classes_end TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS period_milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      period_code TEXT NOT NULL REFERENCES academic_periods(code) ON DELETE CASCADE,
      position INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      start_date TEXT NOT NULL DEFAULT '',
      end_date TEXT NOT NULL DEFAULT '',
      highlight INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS schedule_courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      school_id TEXT NOT NULL REFERENCES schedule_schools(id) ON DELETE CASCADE,
      period_code TEXT NOT NULL REFERENCES academic_periods(code) ON DELETE CASCADE,
      semester_num INTEGER NOT NULL CHECK (semester_num BETWEEN 1 AND 10),
      name TEXT NOT NULL,
      prof TEXT NOT NULL DEFAULT 'Por asignar',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS schedule_course_blocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL REFERENCES schedule_courses(id) ON DELETE CASCADE,
      day INTEGER NOT NULL CHECK (day BETWEEN 1 AND 6),
      start_hour INTEGER NOT NULL CHECK (start_hour BETWEEN 7 AND 20),
      end_hour INTEGER NOT NULL CHECK (end_hour BETWEEN 8 AND 21 AND end_hour > start_hour),
      location TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_period_milestones_code ON period_milestones(period_code, position);
    CREATE INDEX IF NOT EXISTS idx_sched_courses_school_period_sem ON schedule_courses(school_id, period_code, semester_num);
    CREATE INDEX IF NOT EXISTS idx_sched_blocks_course ON schedule_course_blocks(course_id, day, start_hour);
  `);

  const seedTx = sqlite.transaction(() => {
    const upsertSchool = sqlite.prepare(`
      INSERT OR IGNORE INTO schedule_schools (id, name, short_name, icon, color, semesters_count, has_flowchart)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const sc of INITIAL_SCHEDULE_SCHOOLS) {
      upsertSchool.run(
        sc.id,
        sc.name,
        sc.shortName,
        sc.icon,
        sc.color,
        sc.semestersCount,
        sc.hasFlowchart ? 1 : 0
      );
    }

    const periodCount = (
      sqlite.prepare("SELECT COUNT(*) AS count FROM academic_periods").get() as {
        count: number;
      }
    ).count;

    if (periodCount === 0) {
      const insertPeriod = sqlite.prepare(`
        INSERT INTO academic_periods (code, name, status, planning_start, planning_end, classes_start, classes_end, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insertMilestone = sqlite.prepare(`
        INSERT INTO period_milestones (period_code, position, description, start_date, end_date, highlight)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const baseTime = Date.now();
      INITIAL_ACADEMIC_PERIODS.forEach((p, pIdx) => {
        const createdAt = new Date(baseTime + pIdx * 1000).toISOString();
        insertPeriod.run(
          p.code,
          p.name,
          p.status,
          p.planningStart,
          p.planningEnd,
          p.classesStart,
          p.classesEnd,
          createdAt
        );
        p.milestones.forEach((m, mIdx) => {
          insertMilestone.run(
            p.code,
            mIdx,
            m.desc,
            m.start,
            m.end,
            m.highlight ? 1 : 0
          );
        });
      });
    }

    const courseCount = (
      sqlite.prepare("SELECT COUNT(*) AS count FROM schedule_courses").get() as {
        count: number;
      }
    ).count;

    const hasA2026 = sqlite
      .prepare("SELECT 1 FROM academic_periods WHERE code = 'A-2026'")
      .get();

    if (courseCount === 0 && hasA2026) {
      const now = new Date().toISOString();
      const insertCourse = sqlite.prepare(`
        INSERT INTO schedule_courses (school_id, period_code, semester_num, name, prof, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const insertBlock = sqlite.prepare(`
        INSERT INTO schedule_course_blocks (course_id, day, start_hour, end_hour, location)
        VALUES (?, ?, ?, ?, ?)
      `);

      for (const c of INITIAL_ELECTRICA_A2026_COURSES) {
        const res = insertCourse.run(
          "electrica",
          "A-2026",
          c.semesterNum,
          c.name,
          c.prof,
          now
        );
        const courseId = Number(res.lastInsertRowid);
        for (const b of c.blocks) {
          insertBlock.run(courseId, b.d, b.s, b.e, b.loc);
        }
      }
    }
  });

  seedTx();
}

export function getHorariosDb(): Database.Database {
  const sqlite = getSqlite();
  const dbPath = sqlite.name;
  if (globalThis.__ingeulaHorariosReadyPath !== dbPath) {
    initHorariosSchemaAndSeed(sqlite);
    globalThis.__ingeulaHorariosReadyPath = dbPath;
  }
  return sqlite;
}

interface SchoolRow {
  id: string;
  name: string;
  short_name: string;
  icon: string;
  color: string;
  semesters_count: number;
  has_flowchart: number;
}

interface PeriodRow {
  code: string;
  name: string;
  status: string;
  planning_start: string;
  planning_end: string;
  classes_start: string;
  classes_end: string;
  created_at: string;
}

interface MilestoneRow {
  id: number;
  period_code: string;
  position: number;
  description: string;
  start_date: string;
  end_date: string;
  highlight: number;
}

interface CourseRow {
  id: number;
  school_id: string;
  period_code: string;
  semester_num: number;
  name: string;
  prof: string;
  created_at: string;
}

interface BlockRow {
  id: number;
  course_id: number;
  day: number;
  start_hour: number;
  end_hour: number;
  location: string;
}

function mapSchoolRow(row: SchoolRow): ScheduleSchoolOut {
  return {
    id: row.id,
    name: row.name,
    shortName: row.short_name,
    icon: row.icon,
    color: row.color,
    semestersCount: row.semesters_count,
    hasFlowchart: row.has_flowchart === 1,
  };
}

function loadMilestonesForPeriod(
  sqlite: Database.Database,
  code: string
): PeriodMilestoneOut[] {
  const rows = sqlite
    .prepare(
      "SELECT * FROM period_milestones WHERE period_code = ? ORDER BY position ASC, id ASC"
    )
    .all(code) as MilestoneRow[];
  return rows.map((m) => ({
    id: m.id,
    desc: m.description,
    start: m.start_date,
    end: m.end_date,
    highlight: m.highlight === 1,
  }));
}

function mapPeriodRow(
  sqlite: Database.Database,
  row: PeriodRow
): AcademicPeriodOut {
  return {
    code: row.code,
    name: row.name,
    status: row.status as PeriodStatus,
    planningStart: row.planning_start,
    planningEnd: row.planning_end,
    classesStart: row.classes_start,
    classesEnd: row.classes_end,
    createdAt: row.created_at,
    milestones: loadMilestonesForPeriod(sqlite, row.code),
  };
}

export function listScheduleSchools(periodCode?: string | null): ScheduleSchoolOut[] {
  const sqlite = getHorariosDb();
  const rows = sqlite
    .prepare("SELECT * FROM schedule_schools")
    .all() as SchoolRow[];

  rows.sort((a, b) => (SCHOOL_ORDER[a.id] ?? 99) - (SCHOOL_ORDER[b.id] ?? 99));

  const counts: Record<string, number> = {};
  if (periodCode) {
    const countRows = sqlite
      .prepare(
        "SELECT school_id, COUNT(*) AS cnt FROM schedule_courses WHERE period_code = ? GROUP BY school_id"
      )
      .all(periodCode) as Array<{ school_id: string; cnt: number }>;
    for (const r of countRows) {
      counts[r.school_id] = r.cnt;
    }
  }

  return rows.map((r) => {
    const mapped = mapSchoolRow(r);
    if (periodCode) {
      mapped.coursesCount = counts[r.id] ?? 0;
    }
    return mapped;
  });
}

export function getScheduleSchool(schoolId: string): ScheduleSchoolOut | null {
  const sqlite = getHorariosDb();
  const row = sqlite
    .prepare("SELECT * FROM schedule_schools WHERE id = ? LIMIT 1")
    .get(schoolId) as SchoolRow | undefined;
  return row ? mapSchoolRow(row) : null;
}

export function listAcademicPeriods(): AcademicPeriodOut[] {
  const sqlite = getHorariosDb();
  const rows = sqlite
    .prepare("SELECT * FROM academic_periods ORDER BY created_at ASC")
    .all() as PeriodRow[];
  return rows.map((r) => mapPeriodRow(sqlite, r));
}

export function getAcademicPeriod(code: string): AcademicPeriodOut | null {
  const sqlite = getHorariosDb();
  const row = sqlite
    .prepare("SELECT * FROM academic_periods WHERE code = ? LIMIT 1")
    .get(code) as PeriodRow | undefined;
  return row ? mapPeriodRow(sqlite, row) : null;
}

export function createAcademicPeriod(payload: {
  code: string;
  name: string;
  status: PeriodStatus;
  planningStart: string;
  planningEnd: string;
  classesStart: string;
  classesEnd: string;
  milestones: PeriodMilestoneOut[];
}): AcademicPeriodOut {
  const sqlite = getHorariosDb();
  const code = payload.code.trim().toUpperCase();
  const now = new Date().toISOString();

  const tx = sqlite.transaction(() => {
    sqlite
      .prepare(
        `
        INSERT INTO academic_periods (code, name, status, planning_start, planning_end, classes_start, classes_end, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `
      )
      .run(
        code,
        payload.name.trim() || `Período Lectivo ${code}`,
        payload.status,
        payload.planningStart || "",
        payload.planningEnd || "",
        payload.classesStart || "",
        payload.classesEnd || "",
        now
      );

    const insM = sqlite.prepare(
      `
      INSERT INTO period_milestones (period_code, position, description, start_date, end_date, highlight)
      VALUES (?, ?, ?, ?, ?, ?)
    `
    );
    payload.milestones.forEach((m, idx) => {
      insM.run(
        code,
        idx,
        m.desc.trim(),
        m.start || "",
        m.end || m.start || "",
        m.highlight ? 1 : 0
      );
    });
  });

  tx();
  return getAcademicPeriod(code)!;
}

export function updateAcademicPeriod(
  code: string,
  payload: {
    name: string;
    status: PeriodStatus;
    planningStart: string;
    planningEnd: string;
    classesStart: string;
    classesEnd: string;
    milestones: PeriodMilestoneOut[];
  }
): AcademicPeriodOut | null {
  const sqlite = getHorariosDb();
  const existing = getAcademicPeriod(code);
  if (!existing) return null;

  const tx = sqlite.transaction(() => {
    sqlite
      .prepare(
        `
        UPDATE academic_periods
        SET name = ?, status = ?, planning_start = ?, planning_end = ?, classes_start = ?, classes_end = ?
        WHERE code = ?
      `
      )
      .run(
        payload.name.trim() || `Período Lectivo ${code}`,
        payload.status,
        payload.planningStart || "",
        payload.planningEnd || "",
        payload.classesStart || "",
        payload.classesEnd || "",
        code
      );

    sqlite.prepare("DELETE FROM period_milestones WHERE period_code = ?").run(code);
    const insM = sqlite.prepare(
      `
      INSERT INTO period_milestones (period_code, position, description, start_date, end_date, highlight)
      VALUES (?, ?, ?, ?, ?, ?)
    `
    );
    payload.milestones.forEach((m, idx) => {
      insM.run(
        code,
        idx,
        m.desc.trim(),
        m.start || "",
        m.end || m.start || "",
        m.highlight ? 1 : 0
      );
    });
  });

  tx();
  return getAcademicPeriod(code);
}

export function updateAcademicPeriodStatus(
  code: string,
  status: PeriodStatus
): AcademicPeriodOut | null {
  const sqlite = getHorariosDb();
  const res = sqlite
    .prepare("UPDATE academic_periods SET status = ? WHERE code = ?")
    .run(status, code);
  if (res.changes === 0) return null;
  return getAcademicPeriod(code);
}

export function deleteAcademicPeriod(code: string): { ok: boolean; error?: string; status?: number } {
  const sqlite = getHorariosDb();
  const total = (
    sqlite.prepare("SELECT COUNT(*) AS count FROM academic_periods").get() as {
      count: number;
    }
  ).count;

  if (total <= 1) {
    return {
      ok: false,
      status: 400,
      error: "Debe existir al menos un período lectivo en el sistema.",
    };
  }

  const res = sqlite.prepare("DELETE FROM academic_periods WHERE code = ?").run(code);
  if (res.changes === 0) {
    return { ok: false, status: 404, error: `Período '${code}' no encontrado.` };
  }
  return { ok: true };
}

export function getCoursesWithBlocks(
  schoolId: string,
  periodCode: string
): ScheduleCourseWithBlocks[] {
  const sqlite = getHorariosDb();
  const courseRows = sqlite
    .prepare(
      `
      SELECT * FROM schedule_courses
      WHERE school_id = ? AND period_code = ?
      ORDER BY semester_num ASC, id ASC
    `
    )
    .all(schoolId, periodCode) as CourseRow[];

  if (courseRows.length === 0) return [];

  const courseIds = courseRows.map((c) => c.id);
  const placeholders = courseIds.map(() => "?").join(",");
  const blockRows = sqlite
    .prepare(
      `
      SELECT * FROM schedule_course_blocks
      WHERE course_id IN (${placeholders})
      ORDER BY day ASC, start_hour ASC, id ASC
    `
    )
    .all(...courseIds) as BlockRow[];

  const blocksByCourse = new Map<number, ScheduleBlock[]>();
  for (const b of blockRows) {
    const list = blocksByCourse.get(b.course_id) || [];
    list.push({ d: b.day, s: b.start_hour, e: b.end_hour, loc: b.location });
    blocksByCourse.set(b.course_id, list);
  }

  return courseRows.map((c) => ({
    id: c.id,
    schoolId: c.school_id,
    periodCode: c.period_code,
    semesterNum: c.semester_num,
    name: c.name,
    prof: c.prof,
    blocks: blocksByCourse.get(c.id) || [],
  }));
}

export function buildScheduleResponse(
  school: ScheduleSchoolOut,
  periodCode: string
): ScheduleResponseOut {
  const courses = getCoursesWithBlocks(school.id, periodCode);
  const bySem = new Map<number, ScheduleCourseOut[]>();
  for (let s = 1; s <= school.semestersCount; s++) {
    bySem.set(s, []);
  }

  for (const c of courses) {
    const arr = bySem.get(c.semesterNum);
    if (arr) {
      arr.push({
        id: String(c.id),
        name: c.name,
        prof: c.prof,
        blocks: c.blocks,
      });
    }
  }

  const semesters: SemesterGroupOut[] = [];
  for (let s = 1; s <= school.semestersCount; s++) {
    semesters.push({
      name: `${SCHEDULE_ROMAN[s - 1]} SEMESTRE`,
      semesterNum: s,
      courses: bySem.get(s) || [],
    });
  }

  return {
    schoolId: school.id,
    periodCode,
    semesters,
  };
}

export function getCourseById(
  schoolId: string,
  periodCode: string,
  courseId: number
): ScheduleCourseWithBlocks | null {
  const sqlite = getHorariosDb();
  const c = sqlite
    .prepare(
      "SELECT * FROM schedule_courses WHERE id = ? AND school_id = ? AND period_code = ? LIMIT 1"
    )
    .get(courseId, schoolId, periodCode) as CourseRow | undefined;
  if (!c) return null;

  const blockRows = sqlite
    .prepare(
      "SELECT * FROM schedule_course_blocks WHERE course_id = ? ORDER BY day ASC, start_hour ASC, id ASC"
    )
    .all(c.id) as BlockRow[];

  return {
    id: c.id,
    schoolId: c.school_id,
    periodCode: c.period_code,
    semesterNum: c.semester_num,
    name: c.name,
    prof: c.prof,
    blocks: blockRows.map((b) => ({
      d: b.day,
      s: b.start_hour,
      e: b.end_hour,
      loc: b.location,
    })),
  };
}

export function createScheduleCourse(params: {
  schoolId: string;
  periodCode: string;
  semesterNum: number;
  name: string;
  prof: string;
  blocks: ScheduleBlock[];
}): ScheduleCourseOut {
  const sqlite = getHorariosDb();
  const now = new Date().toISOString();
  let insertedId = 0;

  const tx = sqlite.transaction(() => {
    const res = sqlite
      .prepare(
        `
        INSERT INTO schedule_courses (school_id, period_code, semester_num, name, prof, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `
      )
      .run(
        params.schoolId,
        params.periodCode,
        params.semesterNum,
        params.name.trim(),
        params.prof.trim() || "Por asignar",
        now
      );
    insertedId = Number(res.lastInsertRowid);

    const insB = sqlite.prepare(
      `
      INSERT INTO schedule_course_blocks (course_id, day, start_hour, end_hour, location)
      VALUES (?, ?, ?, ?, ?)
    `
    );
    for (const b of params.blocks) {
      insB.run(insertedId, b.d, b.s, b.e, (b.loc || "").trim());
    }
  });

  tx();
  const loaded = getCourseById(params.schoolId, params.periodCode, insertedId)!;
  return {
    id: String(loaded.id),
    name: loaded.name,
    prof: loaded.prof,
    blocks: loaded.blocks,
  };
}

export function updateScheduleCourse(params: {
  schoolId: string;
  periodCode: string;
  courseId: number;
  semesterNum: number;
  name: string;
  prof: string;
  blocks: ScheduleBlock[];
}): ScheduleCourseOut | null {
  const sqlite = getHorariosDb();
  const existing = getCourseById(params.schoolId, params.periodCode, params.courseId);
  if (!existing) return null;

  const tx = sqlite.transaction(() => {
    sqlite
      .prepare(
        `
        UPDATE schedule_courses
        SET semester_num = ?, name = ?, prof = ?
        WHERE id = ? AND school_id = ? AND period_code = ?
      `
      )
      .run(
        params.semesterNum,
        params.name.trim(),
        params.prof.trim() || "Por asignar",
        params.courseId,
        params.schoolId,
        params.periodCode
      );

    sqlite
      .prepare("DELETE FROM schedule_course_blocks WHERE course_id = ?")
      .run(params.courseId);

    const insB = sqlite.prepare(
      `
      INSERT INTO schedule_course_blocks (course_id, day, start_hour, end_hour, location)
      VALUES (?, ?, ?, ?, ?)
    `
    );
    for (const b of params.blocks) {
      insB.run(params.courseId, b.d, b.s, b.e, (b.loc || "").trim());
    }
  });

  tx();
  const loaded = getCourseById(params.schoolId, params.periodCode, params.courseId)!;
  return {
    id: String(loaded.id),
    name: loaded.name,
    prof: loaded.prof,
    blocks: loaded.blocks,
  };
}

export function deleteScheduleCourse(
  schoolId: string,
  periodCode: string,
  courseId: number
): boolean {
  const sqlite = getHorariosDb();
  const res = sqlite
    .prepare(
      "DELETE FROM schedule_courses WHERE id = ? AND school_id = ? AND period_code = ?"
    )
    .run(courseId, schoolId, periodCode);
  return res.changes > 0;
}

export function clearSemesterCourses(
  schoolId: string,
  periodCode: string,
  semesterNum: number
): number {
  const sqlite = getHorariosDb();
  const res = sqlite
    .prepare(
      "DELETE FROM schedule_courses WHERE school_id = ? AND period_code = ? AND semester_num = ?"
    )
    .run(schoolId, periodCode, semesterNum);
  return res.changes;
}

export function bulkImportScheduleCourses(params: {
  school: ScheduleSchoolOut;
  periodCode: string;
  courses: Array<{
    semesterNum: number;
    name: string;
    prof: string;
    blocks: ScheduleBlock[];
  }>;
  onlyClean: boolean;
  allowElectiveOverlap: boolean;
}): { inserted: number; skipped: number } {
  const sqlite = getHorariosDb();
  const existing = getCoursesWithBlocks(params.school.id, params.periodCode);
  let inserted = 0;
  let skipped = 0;
  const now = new Date().toISOString();

  const insCourse = sqlite.prepare(`
    INSERT INTO schedule_courses (school_id, period_code, semester_num, name, prof, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insBlock = sqlite.prepare(`
    INSERT INTO schedule_course_blocks (course_id, day, start_hour, end_hour, location)
    VALUES (?, ?, ?, ?, ?)
  `);

  const tx = sqlite.transaction(() => {
    for (const item of params.courses) {
      if (item.semesterNum < 1 || item.semesterNum > params.school.semestersCount) {
        skipped++;
        continue;
      }
      if (!item.name.trim() || item.blocks.length === 0) {
        skipped++;
        continue;
      }

      const conflicts = evaluateCourseConflicts({
        existingCourses: existing,
        semesterNum: item.semesterNum,
        candidateName: item.name.trim(),
        candidateProf: item.prof.trim() || "Por asignar",
        candidateBlocks: item.blocks,
        allowElectiveOverlap: params.allowElectiveOverlap,
      });

      if (
        conflicts.internalOverlaps.length > 0 ||
        (params.onlyClean && conflicts.sameSemCritical.length > 0)
      ) {
        skipped++;
        continue;
      }

      const res = insCourse.run(
        params.school.id,
        params.periodCode,
        item.semesterNum,
        item.name.trim(),
        item.prof.trim() || "Por asignar",
        now
      );
      const courseId = Number(res.lastInsertRowid);
      const cleanBlocks: ScheduleBlock[] = [];
      for (const b of item.blocks) {
        const cleanLoc = (b.loc || "").trim();
        insBlock.run(courseId, b.d, b.s, b.e, cleanLoc);
        cleanBlocks.push({ d: b.d, s: b.s, e: b.e, loc: cleanLoc });
      }

      existing.push({
        id: courseId,
        schoolId: params.school.id,
        periodCode: params.periodCode,
        semesterNum: item.semesterNum,
        name: item.name.trim(),
        prof: item.prof.trim() || "Por asignar",
        blocks: cleanBlocks,
      });
      inserted++;
    }
  });

  tx();
  return { inserted, skipped };
}

export function copyScheduleFromPeriod(
  schoolId: string,
  targetPeriodCode: string,
  sourcePeriodCode: string
): { copied: number } {
  const sqlite = getHorariosDb();
  const sourceCourses = getCoursesWithBlocks(schoolId, sourcePeriodCode);
  const now = new Date().toISOString();

  const insCourse = sqlite.prepare(`
    INSERT INTO schedule_courses (school_id, period_code, semester_num, name, prof, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insBlock = sqlite.prepare(`
    INSERT INTO schedule_course_blocks (course_id, day, start_hour, end_hour, location)
    VALUES (?, ?, ?, ?, ?)
  `);

  const tx = sqlite.transaction(() => {
    sqlite
      .prepare(
        "DELETE FROM schedule_courses WHERE school_id = ? AND period_code = ?"
      )
      .run(schoolId, targetPeriodCode);

    for (const src of sourceCourses) {
      const res = insCourse.run(
        schoolId,
        targetPeriodCode,
        src.semesterNum,
        src.name,
        src.prof,
        now
      );
      const courseId = Number(res.lastInsertRowid);
      for (const b of src.blocks) {
        insBlock.run(courseId, b.d, b.s, b.e, b.loc);
      }
    }
  });

  tx();
  return { copied: sourceCourses.length };
}

export function replaceFullSchedule(
  school: ScheduleSchoolOut,
  periodCode: string,
  semesters: Array<{ name: string; courses: Array<{ name?: string; prof?: string; blocks?: ScheduleBlock[] }> }>
): ScheduleResponseOut {
  const sqlite = getHorariosDb();
  const now = new Date().toISOString();
  const romanToNum = new Map<string, number>();
  SCHEDULE_ROMAN.forEach((r, idx) => romanToNum.set(r, idx + 1));

  const insCourse = sqlite.prepare(`
    INSERT INTO schedule_courses (school_id, period_code, semester_num, name, prof, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insBlock = sqlite.prepare(`
    INSERT INTO schedule_course_blocks (course_id, day, start_hour, end_hour, location)
    VALUES (?, ?, ?, ?, ?)
  `);

  const tx = sqlite.transaction(() => {
    sqlite
      .prepare(
        "DELETE FROM schedule_courses WHERE school_id = ? AND period_code = ?"
      )
      .run(school.id, periodCode);

    semesters.forEach((semObj, idx) => {
      const token = String(semObj.name || "")
        .toUpperCase()
        .replace("SEMESTRE", "")
        .trim();
      const semNum = romanToNum.get(token) ?? idx + 1;
      if (semNum < 1 || semNum > school.semestersCount) return;

      for (const cRaw of semObj.courses || []) {
        const blocksRaw = Array.isArray(cRaw.blocks) ? cRaw.blocks : [];
        const name = String(cRaw.name || "").trim();
        if (!name || blocksRaw.length === 0) continue;

        const validBlocks = blocksRaw
          .map((b) => ({
            d: Number(b.d),
            s: Number(b.s),
            e: Number(b.e),
            loc: String(b.loc || "").trim(),
          }))
          .filter(
            (b) =>
              Number.isInteger(b.d) &&
              b.d >= 1 &&
              b.d <= 6 &&
              Number.isInteger(b.s) &&
              b.s >= 7 &&
              b.s <= 20 &&
              Number.isInteger(b.e) &&
              b.e > b.s &&
              b.e <= 21
          );

        if (validBlocks.length === 0) continue;

        const res = insCourse.run(
          school.id,
          periodCode,
          semNum,
          name,
          String(cRaw.prof || "Por asignar").trim() || "Por asignar",
          now
        );
        const courseId = Number(res.lastInsertRowid);
        for (const b of validBlocks) {
          insBlock.run(courseId, b.d, b.s, b.e, b.loc);
        }
      }
    });
  });

  tx();
  return buildScheduleResponse(school, periodCode);
}

export function getMonitorForPeriod(periodCode: string): SchoolMonitorOut[] {
  const schools = listScheduleSchools();
  const portalDb = readDatabase();

  return schools.map((school) => {
    const courses = getCoursesWithBlocks(school.id, periodCode);
    const audit = computeSchoolAudit(courses, true);
    const activeSemesters = new Set(courses.map((c) => c.semesterNum)).size;
    const activeSecretaries = portalDb.users.filter(
      (u) =>
        u.active &&
        u.role !== "super_admin" &&
        u.assignedScopes.includes(school.id as never)
    ).length;

    return {
      schoolId: school.id,
      schoolName: school.name,
      shortName: school.shortName,
      icon: school.icon,
      color: school.color,
      semestersCount: school.semestersCount,
      totalCourses: courses.length,
      activeSemesters,
      criticalCollisions: audit.semesterCritical.length,
      activeSecretaries,
    };
  });
}

export function exportHorariosBackup() {
  const periods = listAcademicPeriods();
  const sqlite = getHorariosDb();
  const courseRows = sqlite
    .prepare("SELECT * FROM schedule_courses ORDER BY school_id, period_code, semester_num, id")
    .all() as CourseRow[];

  const allBlocks = sqlite
    .prepare("SELECT * FROM schedule_course_blocks ORDER BY course_id, day, start_hour")
    .all() as BlockRow[];

  const blocksMap = new Map<number, ScheduleBlock[]>();
  for (const b of allBlocks) {
    const arr = blocksMap.get(b.course_id) || [];
    arr.push({ d: b.day, s: b.start_hour, e: b.end_hour, loc: b.location });
    blocksMap.set(b.course_id, arr);
  }

  return {
    exportedAt: new Date().toISOString(),
    engine: "SQLite (IngeULA)",
    periods,
    courses: courseRows.map((c) => ({
      schoolId: c.school_id,
      periodCode: c.period_code,
      semesterNum: c.semester_num,
      name: c.name,
      prof: c.prof,
      blocks: blocksMap.get(c.id) || [],
    })),
  };
}

export function getSchoolActiveScheduleSummary(schoolId: string): {
  activePeriod: AcademicPeriodOut | null;
  planningPeriod: AcademicPeriodOut | null;
  preferredPeriod: AcademicPeriodOut | null;
  coursesCount: number;
  activeSemesters: number;
  sampleCourses: Array<{ name: string; prof: string; semesterNum: number }>;
} {
  const periods = listAcademicPeriods();
  const activePeriod = periods.find((p) => p.status === "active") || null;
  const planningPeriod = periods.find((p) => p.status === "planning") || null;

  // Prefer the period that actually has courses loaded for this school, falling back to active -> planning -> first
  let preferredPeriod = activePeriod || planningPeriod || periods[0] || null;
  if (preferredPeriod) {
    const preferredCourses = getCoursesWithBlocks(schoolId, preferredPeriod.code);
    if (preferredCourses.length === 0 && planningPeriod && planningPeriod.code !== preferredPeriod.code) {
      const planningCourses = getCoursesWithBlocks(schoolId, planningPeriod.code);
      if (planningCourses.length > 0) {
        preferredPeriod = planningPeriod;
      }
    }
  }

  const courses = preferredPeriod
    ? getCoursesWithBlocks(schoolId, preferredPeriod.code)
    : [];
  const activeSemesters = new Set(courses.map((c) => c.semesterNum)).size;

  return {
    activePeriod,
    planningPeriod,
    preferredPeriod,
    coursesCount: courses.length,
    activeSemesters,
    sampleCourses: courses.slice(0, 6).map((c) => ({
      name: c.name,
      prof: c.prof,
      semesterNum: c.semesterNum,
    })),
  };
}
