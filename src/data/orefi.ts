export type OrefiCategory =
  | "Constancias y Certificaciones"
  | "Inscripciones y Control de Estudios"
  | "Casos Especiales y Prelaciones"
  | "Cambios, Reincorporaciones y Egreso";

export interface OrefiProcedure {
  id: string;
  title: string;
  category: OrefiCategory;
  currentProcess: string;
  projectedDigitalFlow: string;
  typicalRequirements: string[];
  status: "Proyectado · Fase 24/7";
}

export interface OrefiRoadmapStep {
  step: string;
  title: string;
  description: string;
  highlights: string[];
}

export const OREFI_ROADMAP_STEPS: OrefiRoadmapStep[] = [
  {
    step: "01",
    title: "Guía Clara de Requisitos y Planillas",
    description:
      "Centralizar los recaudos, formatos y pasos reales que hoy exigen los trámites presenciales en la OREFI para evitar viajes innecesarios a La Hechicera.",
    highlights: [
      "Lista verificada de recaudos por tipo de solicitud",
      "Modelos de cartas, planillas y flujogramas descargables",
      "Orientación por escuela y calendario académico",
    ],
  },
  {
    step: "02",
    title: "Solicitudes Digitales Abiertas 24/7",
    description:
      "Digitalizar el inicio de los trámites que actualmente dependen de colas y horario limitado de taquilla, permitiendo registrar la solicitud en cualquier momento.",
    highlights: [
      "Formularios guiados por tipo de trámite OREFI",
      "Carga digital de cédula, constancias y soportes en PDF",
      "Generación automática de comprobante y número de ticket",
    ],
  },
  {
    step: "03",
    title: "Seguimiento en Línea y Retiro Coordinado",
    description:
      "Mantener informado al estudiante sobre el estado de su trámite sin tener que acudir presencialmente solo para preguntar si ya fue procesado.",
    highlights: [
      "Estatus transparente: recibido, en revisión, listo para retiro",
      "Avisos ante recaudos faltantes o correcciones",
      "Integración futura con las coordinaciones de cada escuela",
    ],
  },
];

export const OREFI_PROCEDURES: OrefiProcedure[] = [
  {
    id: "constancia-estudios-notas",
    title: "Constancias de Estudio y Récord Académico",
    category: "Constancias y Certificaciones",
    currentProcess:
      "Solicitud y retiro presencial por taquilla en OREFI en horarios administrativos.",
    projectedDigitalFlow:
      "Solicitud en línea 24/7 con selección de tipo de constancia, carga de datos de expediente y aviso cuando esté lista.",
    typicalRequirements: [
      "Cédula de identidad laminada / copia digital",
      "Número de expediente o matrícula ULA",
      "Comprobante de inscripción del período vigente",
    ],
    status: "Proyectado · Fase 24/7",
  },
  {
    id: "retiro-adicion-materias",
    title: "Retiro, Adición y Modificación de Inscripción",
    category: "Inscripciones y Control de Estudios",
    currentProcess:
      "Entrega de planillas físicas y revisión manual de lapsos en taquilla OREFI.",
    projectedDigitalFlow:
      "Registro digital de solicitud dentro del lapso académico con validación preliminar de asignaturas y soporte documental.",
    typicalRequirements: [
      "Planilla de modificación / retiro de asignatura",
      "Exposición de motivos o soporte (si aplica por lapso)",
      "Constancia de inscripción actual",
    ],
    status: "Proyectado · Fase 24/7",
  },
  {
    id: "levantamiento-prelacion-paralelo",
    title: "Casos Especiales, Paralelos y Revisión de Prelaciones",
    category: "Casos Especiales y Prelaciones",
    currentProcess:
      "Redacción de carta física, recolección de firmas de escuela y consignación presencial ante OREFI.",
    projectedDigitalFlow:
      "Formulario estructurado por escuela con adjunto de historial académico y trazabilidad entre escuela y OREFI.",
    typicalRequirements: [
      "Carta de solicitud dirigida al Consejo de Escuela / OREFI",
      "Récord académico actualizado",
      "Justificación académica o médica según el caso",
    ],
    status: "Proyectado · Fase 24/7",
  },
  {
    id: "exceso-unidades-credito",
    title: "Solicitud de Exceso de Unidades de Crédito",
    category: "Casos Especiales y Prelaciones",
    currentProcess:
      "Tramitación manual por escrito sujeta a revisión de promedio y aprobación de escuela.",
    projectedDigitalFlow:
      "Pre-verificación de promedio/créditos en línea y envío digital del paquete de solicitud.",
    typicalRequirements: [
      "Planilla o carta de solicitud de exceso de créditos",
      "Récord de notas con promedio ponderado",
      "Propuesta de materias a inscribir",
    ],
    status: "Proyectado · Fase 24/7",
  },
  {
    id: "cambio-escuela-reincorporacion",
    title: "Cambio de Escuela, Traslados y Reincorporaciones",
    category: "Cambios, Reincorporaciones y Egreso",
    currentProcess:
      "Consignación física de carpeta de recaudos en fechas específicas ante registros estudiantiles.",
    projectedDigitalFlow:
      "Checklist interactivo de recaudos y recepción digital previa para validar completitud antes de la entrega oficial.",
    typicalRequirements: [
      "Carta de exposición de motivos",
      "Récord académico completo y copia de cédula",
      "Recaudos exigidos según reglamento vigente",
    ],
    status: "Proyectado · Fase 24/7",
  },
  {
    id: "tramites-egreso-grado",
    title: "Revisión de Expediente para Egreso y Grado",
    category: "Cambios, Reincorporaciones y Egreso",
    currentProcess:
      "Auditoría presencial de recaudos, solvencias y verificación de pensum culminado en taquilla.",
    projectedDigitalFlow:
      "Carga digital de solvencias y documentos de grado con seguimiento por etapas hasta la aprobación final.",
    typicalRequirements: [
      "Solvencias administrativas y de biblioteca",
      "Verificación de Servicio Comunitario y Proyecto de Grado",
      "Partida de nacimiento, título de bachiller y cédula",
    ],
    status: "Proyectado · Fase 24/7",
  },
];
