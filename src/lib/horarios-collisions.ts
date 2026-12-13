export interface ScheduleBlock {
  d: number;
  s: number;
  e: number;
  loc: string;
}

export interface ScheduleCourseWithBlocks {
  id: number;
  schoolId: string;
  periodCode: string;
  semesterNum: number;
  name: string;
  prof: string;
  blocks: ScheduleBlock[];
}

export interface OverlapWindow {
  d: number;
  s: number;
  e: number;
  hours: number;
}

export interface InternalOverlap {
  blockIdxA: number;
  blockIdxB: number;
  overlap: OverlapWindow;
}

export interface SameSemesterConflict {
  blockIdx: number;
  otherCourseId: string;
  otherCourseName: string;
  overlap: OverlapWindow;
}

export interface ProfessorConflict {
  blockIdx: number;
  prof: string;
  otherCourseId: string;
  otherCourseName: string;
  otherSemester: string;
  overlap: OverlapWindow;
}

export interface RoomConflict {
  blockIdx: number;
  loc: string;
  otherCourseId: string;
  otherCourseName: string;
  otherSemester: string;
  overlap: OverlapWindow;
}

export interface EvaluatedCourseConflicts {
  sameSemCritical: SameSemesterConflict[];
  sameSemParallel: SameSemesterConflict[];
  sameSemElective: SameSemesterConflict[];
  profConflicts: ProfessorConflict[];
  roomConflicts: RoomConflict[];
  internalOverlaps: InternalOverlap[];
}

export interface SchoolAuditResult {
  semesterCritical: Array<{
    semIdx: number;
    semName: string;
    courseA: { id: string; name: string };
    courseB: { id: string; name: string };
    overlaps: OverlapWindow[];
  }>;
  profCollisions: Array<{
    prof: string;
    courseA: { id: string; name: string; semIdx: number; semName: string };
    courseB: { id: string; name: string; semIdx: number; semName: string };
    overlap: OverlapWindow;
  }>;
  roomCollisions: Array<{
    loc: string;
    courseA: { id: string; name: string; semIdx: number; semName: string };
    courseB: { id: string; name: string; semIdx: number; semName: string };
    overlap: OverlapWindow;
  }>;
}

export const SCHEDULE_ROMAN = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
] as const;

const GENERIC_LOCATIONS = new Set([
  "",
  "teoria",
  "av. tulio",
  "av. don tulio",
  "don tulio",
  "la hechicera",
  "hechicera",
  "postgrado",
  "por definir",
  "virtual",
  "s/a",
]);

export function normalizeText(text: string | null | undefined): string {
  const raw = String(text ?? "");
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();
}

export function extractBaseCourseName(name: string): string {
  let base = normalizeText(name);
  base = base.replace(/\(?\s*(sec\.?|seccion)\s*\d+\s*\)?/gi, "");
  base = base.replace(/[-–]\s*$/, "");
  return base.replace(/\s+/g, " ").trim();
}

export function isElectiveCourse(name: string): boolean {
  return /\belectiva\b/i.test(String(name ?? ""));
}

export function areParallelSections(nameA: string, nameB: string): boolean {
  const baseA = extractBaseCourseName(nameA);
  const baseB = extractBaseCourseName(nameB);
  return Boolean(baseA) && baseA === baseB && normalizeText(nameA) !== normalizeText(nameB);
}

export function extractProfessors(profStr: string | null | undefined): string[] {
  const norm = normalizeText(profStr);
  if (!norm || norm === "por asignar" || norm === "sin asignar" || norm === "n/a") {
    return [];
  }
  return norm
    .split(/[/,&]/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 3);
}

export function blocksOverlap(b1: ScheduleBlock, b2: ScheduleBlock): OverlapWindow | null {
  if (Number(b1.d) !== Number(b2.d)) return null;
  const start = Math.max(Number(b1.s), Number(b2.s));
  const end = Math.min(Number(b1.e), Number(b2.e));
  if (start < end) {
    return { d: Number(b1.d), s: start, e: end, hours: end - start };
  }
  return null;
}

export function evaluateCourseConflicts(params: {
  existingCourses: ScheduleCourseWithBlocks[];
  semesterNum: number;
  candidateName: string;
  candidateProf: string;
  candidateBlocks: ScheduleBlock[];
  excludeCourseId?: number | null;
  allowElectiveOverlap?: boolean;
}): EvaluatedCourseConflicts {
  const {
    existingCourses,
    semesterNum,
    candidateName,
    candidateProf,
    candidateBlocks,
    excludeCourseId = null,
    allowElectiveOverlap = true,
  } = params;

  const sameSemCritical: SameSemesterConflict[] = [];
  const sameSemParallel: SameSemesterConflict[] = [];
  const sameSemElective: SameSemesterConflict[] = [];
  const profConflicts: ProfessorConflict[] = [];
  const roomConflicts: RoomConflict[] = [];
  const internalOverlaps: InternalOverlap[] = [];

  for (let i = 0; i < candidateBlocks.length; i++) {
    for (let j = i + 1; j < candidateBlocks.length; j++) {
      const ov = blocksOverlap(candidateBlocks[i], candidateBlocks[j]);
      if (ov) {
        internalOverlaps.push({ blockIdxA: i, blockIdxB: j, overlap: ov });
      }
    }
  }

  const candProfs = extractProfessors(candidateProf);

  for (const existing of existingCourses) {
    if (excludeCourseId !== null && existing.id === excludeCourseId) continue;

    const exProfs = extractProfessors(existing.prof);

    for (let bIdx = 0; bIdx < candidateBlocks.length; bIdx++) {
      const bNew = candidateBlocks[bIdx];
      for (const bEx of existing.blocks) {
        const ov = blocksOverlap(bNew, bEx);
        if (!ov) continue;

        if (existing.semesterNum === semesterNum) {
          const info: SameSemesterConflict = {
            blockIdx: bIdx,
            otherCourseId: String(existing.id),
            otherCourseName: existing.name,
            overlap: ov,
          };
          if (areParallelSections(candidateName, existing.name)) {
            sameSemParallel.push(info);
          } else if (isElectiveCourse(candidateName) && isElectiveCourse(existing.name)) {
            if (allowElectiveOverlap) {
              sameSemElective.push(info);
            } else {
              sameSemCritical.push(info);
            }
          } else {
            sameSemCritical.push(info);
          }
        }

        const sharedProf = candProfs.find((p) => exProfs.includes(p));
        if (sharedProf) {
          profConflicts.push({
            blockIdx: bIdx,
            prof: existing.prof,
            otherCourseId: String(existing.id),
            otherCourseName: existing.name,
            otherSemester: `${SCHEDULE_ROMAN[existing.semesterNum - 1] || existing.semesterNum} SEMESTRE`,
            overlap: ov,
          });
        }

        const locNew = normalizeText(bNew.loc);
        const locEx = normalizeText(bEx.loc);
        if (locNew && locNew === locEx && !GENERIC_LOCATIONS.has(locNew)) {
          roomConflicts.push({
            blockIdx: bIdx,
            loc: bNew.loc || "",
            otherCourseId: String(existing.id),
            otherCourseName: existing.name,
            otherSemester: `${SCHEDULE_ROMAN[existing.semesterNum - 1] || existing.semesterNum} SEMESTRE`,
            overlap: ov,
          });
        }
      }
    }
  }

  return {
    sameSemCritical,
    sameSemParallel,
    sameSemElective,
    profConflicts,
    roomConflicts,
    internalOverlaps,
  };
}

export function computeSchoolAudit(
  courses: ScheduleCourseWithBlocks[],
  allowElectiveOverlap = true
): SchoolAuditResult {
  const semesterCritical: SchoolAuditResult["semesterCritical"] = [];
  const profCollisions: SchoolAuditResult["profCollisions"] = [];
  const roomCollisions: SchoolAuditResult["roomCollisions"] = [];

  for (let i = 0; i < courses.length; i++) {
    const cA = courses[i];
    const profsA = extractProfessors(cA.prof);

    for (let j = i + 1; j < courses.length; j++) {
      const cB = courses[j];
      const profsB = extractProfessors(cB.prof);
      const sharedProf = profsA.find((p) => profsB.includes(p));

      const sameSemOverlaps: OverlapWindow[] = [];

      for (const bA of cA.blocks) {
        for (const bB of cB.blocks) {
          const ov = blocksOverlap(bA, bB);
          if (!ov) continue;

          if (cA.semesterNum === cB.semesterNum) {
            sameSemOverlaps.push(ov);
          }

          if (sharedProf) {
            profCollisions.push({
              prof: cA.prof,
              courseA: {
                id: String(cA.id),
                name: cA.name,
                semIdx: cA.semesterNum - 1,
                semName: `${SCHEDULE_ROMAN[cA.semesterNum - 1] || cA.semesterNum} SEMESTRE`,
              },
              courseB: {
                id: String(cB.id),
                name: cB.name,
                semIdx: cB.semesterNum - 1,
                semName: `${SCHEDULE_ROMAN[cB.semesterNum - 1] || cB.semesterNum} SEMESTRE`,
              },
              overlap: ov,
            });
          }

          const locA = normalizeText(bA.loc);
          const locB = normalizeText(bB.loc);
          if (locA && locA === locB && !GENERIC_LOCATIONS.has(locA)) {
            roomCollisions.push({
              loc: bA.loc,
              courseA: {
                id: String(cA.id),
                name: cA.name,
                semIdx: cA.semesterNum - 1,
                semName: `${SCHEDULE_ROMAN[cA.semesterNum - 1] || cA.semesterNum} SEMESTRE`,
              },
              courseB: {
                id: String(cB.id),
                name: cB.name,
                semIdx: cB.semesterNum - 1,
                semName: `${SCHEDULE_ROMAN[cB.semesterNum - 1] || cB.semesterNum} SEMESTRE`,
              },
              overlap: ov,
            });
          }
        }
      }

      if (sameSemOverlaps.length > 0) {
        const isPar = areParallelSections(cA.name, cB.name);
        const bothEl = isElectiveCourse(cA.name) && isElectiveCourse(cB.name);
        if (!isPar && !(bothEl && allowElectiveOverlap)) {
          semesterCritical.push({
            semIdx: cA.semesterNum - 1,
            semName: `${SCHEDULE_ROMAN[cA.semesterNum - 1] || cA.semesterNum} SEMESTRE`,
            courseA: { id: String(cA.id), name: cA.name },
            courseB: { id: String(cB.id), name: cB.name },
            overlaps: sameSemOverlaps,
          });
        }
      }
    }
  }

  return { semesterCritical, profCollisions, roomCollisions };
}
