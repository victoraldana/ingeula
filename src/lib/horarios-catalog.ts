export const PENSUM_SUGGESTIONS_BY_SCHOOL: Record<
  string,
  Record<number, string[]>
> = {
  electrica: {
    1: [
      "Cálculo 10",
      "Química 11",
      "Sist. de Representación 10",
      "Humanidades (Cienc. Tecnolog.)",
    ],
    2: [
      "Cálculo 20",
      "Física 10",
      "Sist. de Representación 20",
      "Estadística",
    ],
    3: [
      "Cálculo 30",
      "Física 20",
      "Lab. Física General",
      "Electricidad y Magnetismo",
      "Programación Digital 10",
    ],
    4: [
      "Cálculo 40",
      "Mecánica Racional",
      "Introducción Ing. Eléctrica",
      "Circuitos Eléctricos I",
      "Redacción de Informes",
    ],
    5: [
      "Matemáticas Especiales",
      "Electrónica I",
      "Fundamento de Mediciones",
      "Circuitos Eléctricos II",
      "Sistemas Digitales",
    ],
    6: [
      "Campos Electromagnéticos",
      "Electrónica II",
      "Laboratorio Electrónica I",
      "Circuitos Eléctricos III",
      "Lab. Circuitos",
      "Máquinas Eléctricas I",
    ],
    7: [
      "Sistemas Lineales",
      "Electrónica III",
      "Lab. Electrónica II",
      "Sist. Transmisión",
      "Lab. Máquinas I",
      "Máquinas Eléctricas II",
    ],
    8: [
      "Comunicaciones I",
      "Sistemas de Control",
      "Lab. Electrónica III",
      "Mediciones Eléctricas",
      "Lab. Máquinas II",
      "Sistemas de Potencia I",
    ],
    9: [
      "Instalaciones Eléctricas",
      "Lab. Control",
      "Ingeniería Económica",
      "Electiva I",
      "Electiva II",
    ],
    10: [
      "Relaciones Industriales",
      "Electiva III",
      "Electiva IV",
      "Trabajo de Grado",
    ],
  },
  basica: {
    1: [
      "Cálculo 10",
      "Química 11",
      "Sistemas de Representación 10",
      "Introducción a la Ingeniería",
    ],
    2: [
      "Cálculo 20",
      "Física 11",
      "Sistemas de Representación 20",
      "Álgebra Lineal",
    ],
    3: [
      "Cálculo 30",
      "Física 21",
      "Lab. Física General",
      "Programación Digital 10",
      "Estadística",
    ],
    4: [
      "Cálculo 40",
      "Mecánica Racional",
      "Matemáticas Especiales",
      "Redacción de Informes Técnicos",
    ],
  },
  mecanica: {
    4: ["Mecánica Racional", "Termodinámica I", "Ciencia de los Materiales"],
    5: [
      "Mecánica de Sólidos I",
      "Mecánica de Fluidos I",
      "Termodinámica II",
      "Procesos de Manufactura I",
    ],
    6: [
      "Mecánica de Sólidos II",
      "Transferencia de Calor",
      "Dinámica de Máquinas",
      "Elementos de Máquinas I",
    ],
    7: [
      "Elementos de Máquinas II",
      "Turbomáquinas",
      "Vibraciones Mecánicas",
      "Control Automático",
    ],
    8: [
      "Diseño Mecánico",
      "Plantas Térmicas",
      "Refrigeración y Aire Acondicionado",
    ],
    9: [
      "Mantenimiento Industrial",
      "Ingeniería Económica",
      "Electiva Técnica I",
    ],
    10: ["Trabajo de Grado", "Electiva Técnica II"],
  },
  civil: {
    4: ["Mecánica Racional", "Topografía I", "Geología General"],
    5: [
      "Resistencia de Materiales I",
      "Mecánica de Fluidos",
      "Materiales de Construcción",
      "Topografía II",
    ],
    6: [
      "Análisis Estructural I",
      "Hidrología",
      "Mecánica de Suelos I",
      "Vialidad I",
    ],
    7: [
      "Concreto Armado I",
      "Hidráulica Aplicada",
      "Mecánica de Suelos II",
      "Vialidad II",
    ],
    8: [
      "Concreto Armado II",
      "Estructuras Metálicas",
      "Ingeniería Sanitaria I",
      "Fundaciones",
    ],
    9: ["Ingeniería Sísmica", "Pavimentos", "Gerencia de Obras"],
    10: ["Trabajo Especial de Grado", "Electiva Civil"],
  },
  sistemas: {
    4: ["Programación II", "Estructuras Discretas", "Teoría de Sistemas"],
    5: [
      "Estructuras de Datos",
      "Arquitectura del Computador",
      "Investigación de Operaciones I",
      "Probabilidad y Estadística",
    ],
    6: [
      "Bases de Datos",
      "Sistemas Operativos",
      "Investigación de Operaciones II",
      "Modelado de Sistemas",
    ],
    7: [
      "Ingeniería de Software",
      "Redes de Computadores",
      "Simulación de Sistemas",
      "Control de Sistemas",
    ],
    8: [
      "Inteligencia Artificial",
      "Sistemas Distribuidos",
      "Sistemas de Información",
    ],
    9: [
      "Gerencia de Proyectos",
      "Seguridad Informática",
      "Electiva de Sistemas I",
    ],
    10: ["Trabajo de Grado", "Electiva de Sistemas II"],
  },
  geologica: {
    4: ["Geología Física", "Mineralogía", "Topografía Geológica"],
    5: [
      "Petrología Ígnea y Metamórfica",
      "Sedimentología",
      "Geología Estructural I",
    ],
    6: [
      "Estratigrafía",
      "Paleontología",
      "Geología Estructural II",
      "Geoquímica",
    ],
    7: [
      "Geofísica Aplicada",
      "Hidrogeología",
      "Geología de Campo I",
      "Yacimientos Minerales",
    ],
    8: ["Geología del Petróleo", "Geotecnia", "Sensores Remotos"],
    9: [
      "Geología de Venezuela",
      "Evaluación de Recursos",
      "Electiva Geológica I",
    ],
    10: ["Trabajo Especial de Grado", "Electiva Geológica II"],
  },
  quimica: {
    4: [
      "Química Orgánica I",
      "Balance de Materia y Energía",
      "Fisicoquímica I",
    ],
    5: [
      "Termodinámica Química I",
      "Fenómenos de Transporte I",
      "Fisicoquímica II",
      "Química Analítica",
    ],
    6: [
      "Termodinámica Química II",
      "Transferencia de Calor",
      "Transferencia de Masa I",
      "Cinética Química",
    ],
    7: [
      "Operaciones Unitarias I",
      "Diseño de Reactores",
      "Control de Procesos",
    ],
    8: [
      "Operaciones Unitarias II",
      "Diseño de Plantas Químicas",
      "Ingeniería Ambiental",
    ],
    9: [
      "Simulación de Procesos",
      "Ingeniería Económica",
      "Electiva Química I",
    ],
    10: ["Trabajo Especial de Grado", "Electiva Química II"],
  },
};

export const SCHEDULE_DAYS = [
  { id: 1, label: "Lunes", short: "Lun" },
  { id: 2, label: "Martes", short: "Mar" },
  { id: 3, label: "Miércoles", short: "Mié" },
  { id: 4, label: "Jueves", short: "Jue" },
  { id: 5, label: "Viernes", short: "Vie" },
  { id: 6, label: "Sábado", short: "Sáb" },
] as const;

export const SCHEDULE_HOURS = [
  7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
] as const;

export function formatHourLabel(hour: number): string {
  const h = Number(hour);
  if (h === 12) return "12:00 PM";
  if (h > 12) return `${h - 12}:00 PM`;
  return `${h}:00 AM`;
}

export function formatHourShort(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function formatDateVE(iso: string): string {
  if (!iso) return "—";
  const parts = String(iso).split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function buildOfficialMilestonesTemplate(
  code: string,
  prevCode = "A-2026",
  nextCode = "A-2027"
) {
  const p = code || "B-2026";
  return [
    { desc: `Inscripciones vía web para el período ${p}.`, start: "", end: "", highlight: true },
    { desc: "Solicitudes de Excepciones Académicas (Exceso de U.C., Horas de Colisión, Rompimiento de Prelación, Paralelos, Régimen especial)", start: "", end: "", highlight: false },
    { desc: "Solicitudes de inscripción de Trabajo de Grado y Pasantías.", start: "", end: "", highlight: false },
    { desc: `Inicio de Actividades Docentes ${p}`, start: "", end: "", highlight: true },
    { desc: "Recepción de expedientes de ingreso (Traslado, Equivalencia de Egresados, Cambios de Opción Interno y Cambios de Núcleo).", start: "", end: "", highlight: false },
    { desc: `Fecha Límite Cierre de PRC de Trabajo de Grado y Pasantías del período ${prevCode}.`, start: "", end: "", highlight: false },
    { desc: "Apertura del proceso de Retiro de Asignaturas.", start: "", end: "", highlight: false },
    { desc: "Inscripción de Excepciones aprobadas (Exceso de U.C., Horas de Colisión, etc.).", start: "", end: "", highlight: false },
    { desc: "Evaluación de las Solicitudes de Ingreso (Traslado, Equivalencia de Egresado, Cambios de Opción / de Núcleo).", start: "", end: "", highlight: false },
    { desc: `Inactivar estudiantes sin carga académica período ${p}.`, start: "", end: "", highlight: false },
    { desc: "Trámites de Permanencia (Diferimiento de Inicio de Clases, Renovación de Cupo, Recuperación de Cupo, Reincorporación por Causas no Imputables).", start: "", end: "", highlight: false },
    { desc: "Fecha límite para inscripción de Trabajo Especial de Grado y/o Pasantías, por parte de los coordinadores de inscripción.", start: "", end: "", highlight: false },
    { desc: "Auditoría de inscripciones, con listados de excepciones académicas aprobadas.", start: "", end: "", highlight: false },
    { desc: "Formalización de cambios de opción y cambios de núcleo aprobados.", start: "", end: "", highlight: false },
    { desc: "Cierre del proceso para Retiro de Asignaturas.", start: "", end: "", highlight: true },
    { desc: `Configuración de Nuevo Período Lectivo (${nextCode}) en el sistema ULA-SIRE.`, start: "", end: "", highlight: false },
    { desc: `Reincorporaciones próximo período ${nextCode} (Estudiantes con inactividad menor a 24 meses).`, start: "", end: "", highlight: false },
    { desc: `Finalización de Actividades Docentes ${p}`, start: "", end: "", highlight: true },
    { desc: `Cierre y Firmas de las Planillas de Registro de Calificaciones del Período ${p}.`, start: "", end: "", highlight: false },
  ];
}
