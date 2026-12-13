import type { ScheduleBlock } from "./horarios-collisions";

export interface ScheduleSchoolSeed {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  semestersCount: number;
  hasFlowchart: boolean;
}

export interface AcademicPeriodSeed {
  code: string;
  name: string;
  status: "planning" | "active" | "closed";
  planningStart: string;
  planningEnd: string;
  classesStart: string;
  classesEnd: string;
  milestones: Array<{
    desc: string;
    start: string;
    end: string;
    highlight: boolean;
  }>;
}

export interface InitialScheduleCourseSeed {
  semesterNum: number;
  name: string;
  prof: string;
  blocks: ScheduleBlock[];
}

export const INITIAL_SCHEDULE_SCHOOLS: ScheduleSchoolSeed[] = [
  { id: "electrica", name: "Ingeniería Eléctrica", shortName: "Eléctrica", icon: "fa-bolt", color: "#003366", semestersCount: 10, hasFlowchart: true },
  { id: "mecanica", name: "Ingeniería Mecánica", shortName: "Mecánica", icon: "fa-gears", color: "#0f4c81", semestersCount: 10, hasFlowchart: false },
  { id: "civil", name: "Ingeniería Civil", shortName: "Civil", icon: "fa-bridge", color: "#1e3a5f", semestersCount: 10, hasFlowchart: false },
  { id: "sistemas", name: "Ingeniería de Sistemas", shortName: "Sistemas", icon: "fa-microchip", color: "#1d4ed8", semestersCount: 10, hasFlowchart: false },
  { id: "geologica", name: "Ingeniería Geológica", shortName: "Geológica", icon: "fa-mountain", color: "#7c2d12", semestersCount: 10, hasFlowchart: false },
  { id: "quimica", name: "Ingeniería Química", shortName: "Química", icon: "fa-flask", color: "#047857", semestersCount: 10, hasFlowchart: false },
  { id: "basica", name: "Escuela Básica de Ingeniería", shortName: "Escuela Básica", icon: "fa-book-open", color: "#4338ca", semestersCount: 4, hasFlowchart: false },
];

export const INITIAL_ACADEMIC_PERIODS: AcademicPeriodSeed[] = [
  {
    code: "A-2026",
    name: "Período Lectivo A-2026",
    status: "active",
    planningStart: "2025-11-10",
    planningEnd: "2026-01-15",
    classesStart: "2026-01-26",
    classesEnd: "2026-06-12",
    milestones: [
      { desc: "Inscripciones vía web para el período A-2026.", start: "2026-01-19", end: "2026-01-21", highlight: true },
      { desc: "Inicio de Actividades Docentes A-2026", start: "2026-01-26", end: "2026-01-26", highlight: true },
      { desc: "Configuración de Nuevo Período Lectivo (B-2026) en el sistema ULA-SIRE.", start: "2026-05-18", end: "2026-06-05", highlight: false },
      { desc: "Finalización de Actividades Docentes A-2026", start: "2026-06-12", end: "2026-06-12", highlight: true },
    ],
  },
  {
    code: "B-2026",
    name: "Período Lectivo B-2026",
    status: "planning",
    planningStart: "2026-05-18",
    planningEnd: "2026-07-08",
    classesStart: "2026-07-15",
    classesEnd: "2026-12-15",
    milestones: [
      { desc: "Inscripciones vía web para el período B-2026.", start: "2026-07-09", end: "2026-07-10", highlight: true },
      { desc: "Solicitudes de Excepciones Académicas (Exceso de U.C., Horas de Colisión, Rompimiento de Prelación, Paralelos, Régimen especial)", start: "2026-06-15", end: "2026-07-21", highlight: false },
      { desc: "Solicitudes de inscripción de Trabajo de Grado y Pasantías.", start: "2026-06-15", end: "2026-07-28", highlight: false },
      { desc: "Inicio de Actividades Docentes B-2026", start: "2026-07-15", end: "2026-07-15", highlight: true },
      { desc: "Recepción de expedientes de ingreso (Traslado, Equivalencia de Egresados, Cambios de Opción Interno y Cambios de Núcleo).", start: "2026-07-22", end: "2026-08-04", highlight: false },
      { desc: "Fecha Límite Cierre de PRC de Trabajo de Grado y Pasantías del período A-2026.", start: "2026-07-29", end: "2026-08-04", highlight: false },
      { desc: "Apertura del proceso de Retiro de Asignaturas.", start: "2026-08-05", end: "2026-08-05", highlight: false },
      { desc: "Inscripción de Excepciones aprobadas (Exceso de U.C., Horas de Colisión, etc.).", start: "2026-08-05", end: "2026-08-11", highlight: false },
      { desc: "Evaluación de las Solicitudes de Ingreso (Traslado, Equivalencia de Egresado, Cambios de Opción / de Núcleo).", start: "2026-08-12", end: "2026-09-29", highlight: false },
      { desc: "Inactivar estudiantes sin carga académica período B-2026.", start: "2026-08-12", end: "2026-09-29", highlight: false },
      { desc: "Trámites de Permanencia (Diferimiento de Inicio de Clases, Renovación de Cupo, Recuperación de Cupo, Reincorporación por Causas no Imputables (estudiantes inactivos mayor a 24 meses)).", start: "2026-09-30", end: "2026-10-06", highlight: false },
      { desc: "Fecha límite para inscripción de Trabajo Especial de Grado y/o Pasantías, por parte de los coordinadores de inscripción.", start: "2026-10-07", end: "2026-10-13", highlight: false },
      { desc: "Auditoría de inscripciones, con listados de excepciones académicas aprobadas.", start: "2026-10-14", end: "2026-10-20", highlight: false },
      { desc: "Formalización de cambios de opción y cambios de núcleo aprobados.", start: "2026-10-21", end: "2026-10-27", highlight: false },
      { desc: "Cierre del proceso para Retiro de Asignaturas.", start: "2026-11-05", end: "2026-11-05", highlight: true },
      { desc: "Configuración de Nuevo Período Lectivo (A-2027) en el sistema ULA-SIRE.", start: "2026-11-11", end: "2026-11-24", highlight: false },
      { desc: "Reincorporaciones próximo período A-2027 (Estudiantes con inactividad menor a 24 meses).", start: "2026-12-02", end: "2026-12-08", highlight: false },
      { desc: "Finalización de Actividades Docentes B-2026", start: "2026-12-15", end: "2026-12-15", highlight: true },
      { desc: "Cierre y Firmas de las Planillas de Registro de Calificaciones del Período B-2026.", start: "2026-12-16", end: "2027-01-12", highlight: false },
    ],
  },
];

export const INITIAL_ELECTRICA_A2026_COURSES: InitialScheduleCourseSeed[] = [
  { semesterNum: 2, name: "Sistemas de Representación 20 (Sec 01)", prof: "Pedro Araujo Gómez", blocks: [{ d: 1, s: 13, e: 17, loc: "02_02_2N-06" }, { d: 6, s: 15, e: 17, loc: "01_01_AV-01" }] },
  { semesterNum: 2, name: "Mecánica Racional (Sec 01)", prof: "Nava P., Gerardo E.", blocks: [{ d: 3, s: 7, e: 8, loc: "02_02_2N-02" }, { d: 3, s: 8, e: 9, loc: "02_02_2N-02" }, { d: 6, s: 8, e: 11, loc: "01_01_AV-05" }] },
  { semesterNum: 2, name: "Mecánica Racional (Sec 02)", prof: "Chirinos, Liliana", blocks: [{ d: 2, s: 8, e: 10, loc: "02_02_2N-02" }, { d: 1, s: 17, e: 19, loc: "01_01_AV-01" }, { d: 5, s: 17, e: 18, loc: "01_01_AV-01" }] },
  { semesterNum: 2, name: "Programación Digital 10 (Sec 01)", prof: "Pedroza, Frendy del C.", blocks: [{ d: 2, s: 8, e: 11, loc: "02_02_2N-06" }, { d: 5, s: 8, e: 11, loc: "02_02_2N-06" }] },
  { semesterNum: 2, name: "Programación Digital 10 (Sec 02)", prof: "Ordoñez, Luis Manuel", blocks: [{ d: 2, s: 10, e: 13, loc: "02_02_2N-06" }, { d: 4, s: 17, e: 19, loc: "01_01_AV-05" }] },
  { semesterNum: 3, name: "Electricidad y Magnetismo", prof: "Ana Arraiz", blocks: [{ d: 5, s: 10, e: 12, loc: "S-141" }] },
  { semesterNum: 4, name: "Introducción Ing. Eléctrica", prof: "Pérez/Ostos/Mora", blocks: [{ d: 1, s: 10, e: 13, loc: "S-141" }] },
  { semesterNum: 5, name: "Circuitos Eléctricos I", prof: "Francisco Araujo", blocks: [{ d: 2, s: 15, e: 17, loc: "S-141" }, { d: 4, s: 14, e: 17, loc: "S-141" }] },
  { semesterNum: 5, name: "Electrónica I", prof: "Joel Cáliz", blocks: [{ d: 4, s: 12, e: 14, loc: "Av. Tulio" }, { d: 5, s: 14, e: 16, loc: "Av. Tulio" }] },
  { semesterNum: 5, name: "Fundamento de Mediciones", prof: "David Quintero", blocks: [{ d: 1, s: 10, e: 12, loc: "Teoría" }, { d: 3, s: 9, e: 10, loc: "Teoría" }, { d: 3, s: 10, e: 12, loc: "Lab Hechicera" }] },
  { semesterNum: 5, name: "Circuitos Eléctricos II", prof: "Marco Molina", blocks: [{ d: 1, s: 7, e: 9, loc: "Postgrado" }, { d: 5, s: 9, e: 11, loc: "Postgrado" }] },
  { semesterNum: 5, name: "Sistemas Digitales", prof: "Luis R. Araujo", blocks: [{ d: 2, s: 8, e: 10, loc: "Audiovisuales" }, { d: 4, s: 8, e: 10, loc: "Audiovisuales" }] },
  { semesterNum: 5, name: "Matemáticas Especiales (Sec 01)", prof: "Armando Rafael Rodriguez Rodriguez", blocks: [{ d: 2, s: 8, e: 10, loc: "02_01_1O-09" }, { d: 4, s: 8, e: 10, loc: "02_01_1O-09" }, { d: 5, s: 8, e: 10, loc: "02_01_1O-09" }] },
  { semesterNum: 6, name: "Campos Electromagnéticos", prof: "Zulima Barboza", blocks: [{ d: 3, s: 8, e: 10, loc: "Av. Tulio" }] },
  { semesterNum: 6, name: "Electrónica II", prof: "Joel Cáliz", blocks: [{ d: 1, s: 14, e: 16, loc: "Av. Tulio" }, { d: 5, s: 9, e: 11, loc: "Av. Tulio" }] },
  { semesterNum: 6, name: "Laboratorio Electrónica I", prof: "Manuel Rodríguez", blocks: [{ d: 2, s: 9, e: 12, loc: "Lab Hechicera" }] },
  { semesterNum: 6, name: "Circuitos Eléctricos III", prof: "Marco Molina", blocks: [{ d: 1, s: 9, e: 11, loc: "Postgrado" }, { d: 2, s: 7, e: 9, loc: "Postgrado" }] },
  { semesterNum: 6, name: "Lab. Circuitos", prof: "Francisco Viloria", blocks: [{ d: 1, s: 11, e: 14, loc: "Lab Hechicera" }] },
  { semesterNum: 6, name: "Máquinas Eléctricas I", prof: "Carlos A. Muñoz", blocks: [{ d: 2, s: 13, e: 15, loc: "La Hechicera" }, { d: 4, s: 10, e: 12, loc: "S-141" }] },
  { semesterNum: 7, name: "Sistemas Lineales", prof: "Orlando Ostos", blocks: [{ d: 2, s: 10, e: 12, loc: "S-141" }, { d: 4, s: 10, e: 12, loc: "S-141" }] },
  { semesterNum: 7, name: "Electrónica III (Sec 1)", prof: "Román Alí Contreras", blocks: [{ d: 2, s: 15, e: 17, loc: "S-141" }, { d: 4, s: 15, e: 17, loc: "S-141" }] },
  { semesterNum: 7, name: "Electrónica III (Sec 2)", prof: "Alberto Medrano", blocks: [{ d: 2, s: 15, e: 17, loc: "Av. Tulio" }, { d: 4, s: 15, e: 17, loc: "Av. Tulio" }] },
  { semesterNum: 7, name: "Lab. Electrónica II", prof: "Antonio Pérez", blocks: [{ d: 1, s: 9, e: 12, loc: "Lab Hechicera" }] },
  { semesterNum: 7, name: "Sist. Transmisión", prof: "Muñoz / Mora", blocks: [{ d: 1, s: 16, e: 18, loc: "Av. Tulio" }, { d: 3, s: 16, e: 18, loc: "Av. Tulio" }] },
  { semesterNum: 7, name: "Lab. Máquinas I", prof: "Jesús Márquez", blocks: [{ d: 3, s: 8, e: 11, loc: "Av. Tulio" }] },
  { semesterNum: 7, name: "Máquinas Eléctricas II (Sec 01)", prof: "Pedro Omar Mora Mogollón", blocks: [{ d: 2, s: 13, e: 15, loc: "01_01_PSTG" }, { d: 4, s: 13, e: 15, loc: "01_01_PSTG" }] },
  { semesterNum: 8, name: "Comunicaciones I", prof: "José R. Uzcátegui", blocks: [{ d: 3, s: 7, e: 9, loc: "Av. Tulio" }] },
  { semesterNum: 8, name: "Sistemas de Control", prof: "David Quintero", blocks: [{ d: 2, s: 8, e: 10, loc: "Lab Comp" }, { d: 4, s: 14, e: 16, loc: "Lab Comp" }] },
  { semesterNum: 8, name: "Lab. Electrónica III", prof: "Alberto Medrano", blocks: [{ d: 4, s: 9, e: 12, loc: "Av. Don Tulio" }] },
  { semesterNum: 8, name: "Mediciones Eléctricas (Sec 01)", prof: "Oscar Enrique Blanco Ortiz", blocks: [{ d: 1, s: 8, e: 10, loc: "01_01_SAV" }, { d: 5, s: 8, e: 10, loc: "01_01_SAV" }] },
  { semesterNum: 8, name: "Sistemas de Potencia I", prof: "Juan Carlos Muñoz", blocks: [{ d: 2, s: 17, e: 19, loc: "Lab Potencia" }, { d: 5, s: 17, e: 19, loc: "Lab Potencia" }] },
  { semesterNum: 9, name: "Lab. Control (Sec 01)", prof: "David Quintero", blocks: [{ d: 2, s: 14, e: 17, loc: "Lab Control" }] },
  { semesterNum: 9, name: "Ingeniería Económica", prof: "Maria D. Urriola", blocks: [{ d: 1, s: 8, e: 10, loc: "Av. Tulio" }, { d: 3, s: 8, e: 10, loc: "Av. Tulio" }] },
  { semesterNum: 9, name: "Electiva I: Radioenlaces", prof: "Nelson Pérez", blocks: [{ d: 4, s: 13, e: 16, loc: "S-141" }] },
  { semesterNum: 9, name: "Electiva II: Inst. Inteligente", prof: "Francisco Viloria", blocks: [{ d: 2, s: 8, e: 10, loc: "S-141" }, { d: 5, s: 8, e: 10, loc: "S-141" }] },
  { semesterNum: 10, name: "Relaciones Industriales", prof: "Maria D. Urriola", blocks: [{ d: 4, s: 9, e: 12, loc: "Av. Tulio" }] },
  { semesterNum: 10, name: "Electiva III: Inst. Industrial", prof: "Oscar Cárdenas", blocks: [{ d: 1, s: 10, e: 12, loc: "S-141" }, { d: 3, s: 10, e: 12, loc: "S-141" }] },
  { semesterNum: 10, name: "Electiva IV: Control Motores", prof: "González/Mora", blocks: [{ d: 2, s: 18, e: 20, loc: "Don Tulio" }, { d: 4, s: 18, e: 20, loc: "Don Tulio" }] },
  { semesterNum: 10, name: "Electiva VI: Microprocesadores", prof: "Luis R. Araujo", blocks: [{ d: 1, s: 10, e: 12, loc: "Audiovisuales" }, { d: 3, s: 10, e: 12, loc: "Audiovisuales" }] },
  { semesterNum: 10, name: "Electiva VII: Transmisión Óptica", prof: "José R. Uzcátegui", blocks: [{ d: 1, s: 7, e: 10, loc: "S-141" }] },
  { semesterNum: 10, name: "Electiva XIX: Sist. Distribución", prof: "Márquez/Dávila", blocks: [{ d: 2, s: 8, e: 10, loc: "Hechicera" }, { d: 3, s: 13, e: 15, loc: "Hechicera" }] },
  { semesterNum: 10, name: "Electiva VIII: Tópicos especiales de EM", prof: "Ana Arraiz", blocks: [{ d: 5, s: 8, e: 10, loc: "S-141" }] },
];
