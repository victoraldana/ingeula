export type SchoolSlug =
  | "sistemas"
  | "electrica"
  | "civil"
  | "mecanica"
  | "quimica"
  | "geologica";

export interface SchoolDepartment {
  name: string;
  focus: string;
}

export interface SchoolFutureModule {
  title: string;
  description: string;
  status: "Activo" | "En preparación" | "Próximamente";
}

export interface EngineeringSchool {
  slug: SchoolSlug;
  code: string;
  shortName: string;
  name: string;
  degreeTitle: string;
  duration: string;
  tagline: string;
  summary: string;
  mission: string;
  image: string;
  accentColor: string;
  accentLight: string;
  focusAreas: string[];
  departments: SchoolDepartment[];
  careerPaths: string[];
  futureModules: SchoolFutureModule[];
}

export const ENGINEERING_SCHOOLS: EngineeringSchool[] = [
  {
    slug: "sistemas",
    code: "EIS",
    shortName: "Sistemas",
    name: "Escuela de Ingeniería de Sistemas",
    degreeTitle: "Ingeniero de Sistemas",
    duration: "10 semestres",
    tagline:
      "Computación, investigación de operaciones, automatización y modelado de sistemas complejos.",
    summary:
      "Forma ingenieros capaces de analizar, diseñar y optimizar sistemas tecnológicos, organizacionales e informáticos mediante matemáticas aplicadas, software e inteligencia de datos.",
    mission:
      "Impulsar la excelencia científica y tecnológica en el estudio de sistemas complejos, integrando computación, control automático e investigación de operaciones al servicio del país y del mundo.",
    image: "/images/school-sistemas.jpg",
    accentColor: "#0039A6",
    accentLight: "#EBF2FF",
    focusAreas: [
      "Ingeniería de Software y Computación",
      "Investigación de Operaciones",
      "Sistemas de Control y Automatización",
      "Ciencia de Datos e Inteligencia Artificial",
    ],
    departments: [
      {
        name: "Departamento de Computación",
        focus: "Algoritmos, ingeniería de software, arquitectura y sistemas distribuidos.",
      },
      {
        name: "Departamento de Investigación de Operaciones",
        focus: "Optimización matemática, simulación, analítica y toma de decisiones.",
      },
      {
        name: "Departamento de Sistemas de Control",
        focus: "Modelado dinámico, control moderno, robótica y automatización inteligente.",
      },
    ],
    careerPaths: [
      "Arquitectura y desarrollo de software a gran escala",
      "Ciencia de datos, analítica predictiva e IA",
      "Optimización de cadenas de suministro y operaciones",
      "Automatización industrial y sistemas embebidos",
    ],
    futureModules: [
      {
        title: "Planificador de Horarios y Prelaciones",
        description: "Armado de horario preliminar con la oferta de EIS, detección de colisiones y chequeo de prelaciones.",
        status: "Próximamente",
      },
      {
        title: "Repositorio de Flujogramas y Guías",
        description: "Pensum actualizado, programas sinópticos, parciales de referencia y material de apoyo.",
        status: "En preparación",
      },
      {
        title: "Solicitudes OREFI de Sistemas",
        description: "Guías de recaudos y futuras planillas digitales para paralelos, retiros y casos especiales.",
        status: "Próximamente",
      },
    ],
  },
  {
    slug: "electrica",
    code: "EIE",
    shortName: "Eléctrica",
    name: "Escuela de Ingeniería Eléctrica",
    degreeTitle: "Ingeniero Electricista",
    duration: "10 semestres",
    tagline:
      "Sistemas de potencia, electrónica, telecomunicaciones y energías renovables.",
    summary:
      "Prepara profesionales con sólida base físico-matemática para diseñar, operar y modernizar redes eléctricas, sistemas electrónicos, comunicaciones y soluciones energéticas sostenibles.",
    mission:
      "Formar ingenieros electricistas líderes en generación, transmisión, electrónica y telecomunicaciones, comprometidos con la innovación energética y el rigor técnico.",
    image: "/images/school-electrica.jpg",
    accentColor: "#0055B8",
    accentLight: "#EAF3FF",
    focusAreas: [
      "Sistemas Eléctricos de Potencia",
      "Electrónica y Circuitos Integrados",
      "Telecomunicaciones y Procesamiento de Señales",
      "Energías Renovables y Eficiencia Energética",
    ],
    departments: [
      {
        name: "Departamento de Potencia",
        focus: "Generación, transmisión, distribución y protección de sistemas eléctricos.",
      },
      {
        name: "Departamento de Electrónica y Comunicaciones",
        focus: "Instrumentación electrónica, sistemas digitales y redes de telecomunicación.",
      },
      {
        name: "Departamento de Circuitos y Medidas",
        focus: "Fundamentos electromagnéticos, metrología eléctrica y máquinas eléctricas.",
      },
    ],
    careerPaths: [
      "Planificación y operación de sistemas de potencia",
      "Diseño de hardware, electrónica de potencia y control",
      "Infraestructura de telecomunicaciones y redes",
      "Proyectos de energía solar, eólica e hidroeléctrica",
    ],
    futureModules: [
      {
        title: "Censo de Intención de Materias",
        description: "Flujograma interactivo con validación de prelaciones y registro de proyección de materias para el próximo semestre.",
        status: "Activo",
      },
      {
        title: "Planificador de Horarios y Prelaciones",
        description: "Armado de horario preliminar con la oferta de EIE, control de choques y validación de prelaciones.",
        status: "Próximamente",
      },
      {
        title: "Solicitudes OREFI de Eléctrica",
        description: "Requisitos claros y futuras planillas digitales para retiros, adiciones y casos especiales.",
        status: "Próximamente",
      },
    ],
  },
  {
    slug: "civil",
    code: "EIC",
    shortName: "Civil",
    name: "Escuela de Ingeniería Civil",
    degreeTitle: "Ingeniero Civil",
    duration: "10 semestres",
    tagline:
      "Estructuras sismorresistentes, hidráulica, vialidad, geotecnia e infraestructura sostenible.",
    summary:
      "Con una de las tradiciones más sólidas de la facultad, forma especialistas en la concepción, cálculo, construcción y gestión de infraestructura segura y resiliente en entornos andinos y urbanos.",
    mission:
      "Desarrollar ingenieros civiles con dominio técnico y responsabilidad social para proyectar obras de infraestructura duraderas, seguras ante amenazas sísmicas e integradas al medio ambiente.",
    image: "/images/school-civil.jpg",
    accentColor: "#1D4ED8",
    accentLight: "#EEF2FF",
    focusAreas: [
      "Ingeniería Estructural y Sismorresistente",
      "Hidráulica y Recursos Hídricos",
      "Vías de Comunicación y Transporte",
      "Geotecnia y Mecánica de Suelos",
    ],
    departments: [
      {
        name: "Departamento de Estructuras",
        focus: "Análisis estructural, concreto armado, acero y diseño sismorresistente.",
      },
      {
        name: "Departamento de Hidráulica y Sanitaria",
        focus: "Hidrología, obras hidráulicas, acueductos e ingeniería ambiental.",
      },
      {
        name: "Departamento de Vías y Geotecnia",
        focus: "Diseño vial, pavimentos, fundaciones y estabilidad de taludes.",
      },
    ],
    careerPaths: [
      "Diseño y cálculo de edificaciones y puentes",
      "Gestión de obras hidráulicas y sanitarias",
      "Planificación vial, movilidad y geotecnia",
      "Gerencia y supervisión de proyectos de construcción",
    ],
    futureModules: [
      {
        title: "Planificador de Horarios y Prelaciones",
        description: "Armado de horario preliminar con la oferta de EIC, control de colisiones y chequeo de prelaciones.",
        status: "Próximamente",
      },
      {
        title: "Flujogramas, Normas y Material de Apoyo",
        description: "Malla curricular descargable, normas técnicas de referencia y guías de asignaturas.",
        status: "En preparación",
      },
      {
        title: "Solicitudes OREFI de Civil",
        description: "Guías de recaudos y futuras solicitudes 24/7 para constancias, paralelos y cambios.",
        status: "Próximamente",
      },
    ],
  },
  {
    slug: "mecanica",
    code: "EIM",
    shortName: "Mecánica",
    name: "Escuela de Ingeniería Mecánica",
    degreeTitle: "Ingeniero Mecánico",
    duration: "10 semestres",
    tagline:
      "Diseño de máquinas, termofluidos, manufactura avanzada y ciencia de materiales.",
    summary:
      "Capacita ingenieros para diseñar, simular, fabricar y mantener sistemas mecánicos, energéticos e industriales de alta precisión, combinando teoría rigurosa con experimentación.",
    mission:
      "Formar profesionales versátiles en mecánica aplicada, energía y manufactura capaces de liderar procesos industriales y soluciones de ingeniería de clase mundial.",
    image: "/images/school-mecanica.jpg",
    accentColor: "#0F4C81",
    accentLight: "#E8F1F8",
    focusAreas: [
      "Diseño Mecánico y Elementos de Máquinas",
      "Ciencias Térmicas y Mecánica de Fluidos",
      "Procesos de Manufactura y Materiales",
      "Mantenimiento Industrial y Robótica Mecánica",
    ],
    departments: [
      {
        name: "Departamento de Tecnología y Diseño",
        focus: "Diseño asistido por computador (CAD/CAE), cinemática y manufactura.",
      },
      {
        name: "Departamento de Ciencias Térmicas",
        focus: "Termodinámica, transferencia de calor, turbomáquinas y energía.",
      },
      {
        name: "Departamento de Mecánica Aplicada",
        focus: "Mecánica de sólidos, vibraciones, metalurgia y ensayos de materiales.",
      },
    ],
    careerPaths: [
      "Diseño de maquinaria, equipos y componentes mecánicos",
      "Ingeniería energética, climatización y turbomaquinaria",
      "Manufactura avanzada, metalmecánica y control de calidad",
      "Gestión de activos y confiabilidad industrial",
    ],
    futureModules: [
      {
        title: "Planificador de Horarios y Prelaciones",
        description: "Armado de horario preliminar con la oferta de EIM, detección de choques y validación de prelaciones.",
        status: "Próximamente",
      },
      {
        title: "Repositorio de Flujogramas y Guías",
        description: "Pensum, programas de asignaturas y material de apoyo para talleres y laboratorios.",
        status: "En preparación",
      },
      {
        title: "Solicitudes OREFI de Mecánica",
        description: "Orientación de trámites estudiantiles y futuras planillas en línea 24/7.",
        status: "Próximamente",
      },
    ],
  },
  {
    slug: "quimica",
    code: "EIQ",
    shortName: "Química",
    name: "Escuela de Ingeniería Química",
    degreeTitle: "Ingeniero Químico",
    duration: "10 semestres",
    tagline:
      "Procesos industriales, fenómenos de transporte, sostenibilidad y transformación de materiales.",
    summary:
      "Forma ingenieros dedicados a diseñar, escalar y optimizar procesos físicos, químicos y biológicos que transforman materias primas en productos de alto valor con criterios de seguridad y sostenibilidad.",
    mission:
      "Educar ingenieros químicos innovadores en ingeniería de procesos, energía, alimentos, materiales y ambiente, sustentados en una fuerte cultura de investigación científica.",
    image: "/images/school-quimica.jpg",
    accentColor: "#00629B",
    accentLight: "#E6F4FA",
    focusAreas: [
      "Operaciones Unitarias y Fenómenos de Transporte",
      "Ingeniería de Reacciones y Catálisis",
      "Procesos Petroquímicos, Alimentos y Farmacia",
      "Ingeniería Ambiental y Bioprocesos",
    ],
    departments: [
      {
        name: "Departamento de Operaciones Unitarias",
        focus: "Separación, transferencia de masa y calor, y simulación de plantas.",
      },
      {
        name: "Departamento de Química Industrial y Aplicada",
        focus: "Reactores químicos, formulación, polímeros y procesos sostenibles.",
      },
      {
        name: "Departamento de Ingeniería de Procesos",
        focus: "Diseño de plantas, control de procesos, seguridad industrial y ambiente.",
      },
    ],
    careerPaths: [
      "Diseño y optimización de plantas de procesos químicos",
      "Industria de alimentos, biotecnología y farmacéutica",
      "Energía, petroquímica y nuevos materiales",
      "Tratamiento de aguas, sostenibilidad y control ambiental",
    ],
    futureModules: [
      {
        title: "Planificador de Horarios y Prelaciones",
        description: "Armado de horario preliminar con la oferta de EIQ, control de colisiones y validación de prelaciones.",
        status: "Próximamente",
      },
      {
        title: "Flujogramas y Guías de Procesos",
        description: "Malla curricular descargable, electivas técnicas y material de referencia para laboratorios.",
        status: "En preparación",
      },
      {
        title: "Solicitudes OREFI de Química",
        description: "Recaudos actualizados y futuras solicitudes digitales 24/7 para casos estudiantiles.",
        status: "Próximamente",
      },
    ],
  },
  {
    slug: "geologica",
    code: "EIG",
    shortName: "Geológica",
    name: "Escuela de Ingeniería Geológica",
    degreeTitle: "Ingeniero Geólogo",
    duration: "10 semestres",
    tagline:
      "Geociencias aplicadas, geomecánica, exploración de recursos, hidrogeología y riesgos geológicos.",
    summary:
      "Forma ingenieros capacitados para estudiar el subsuelo, caracterizar macizos rocosos, explorar recursos minerales, energéticos e hídricos y evaluar amenazas geológicas en entornos andinos y obras de infraestructura.",
    mission:
      "Impulsar la excelencia científica y técnica en las geociencias aplicadas a la ingeniería, formando profesionales comprometidos con el aprovechamiento sostenible de los recursos naturales, la seguridad geotécnica y la gestión del riesgo geológico.",
    image: "/images/school-geologica.jpg",
    accentColor: "#0B5394",
    accentLight: "#EBF4FF",
    focusAreas: [
      "Geología Aplicada y Geotecnia",
      "Geomecánica y Mecánica de Rocas",
      "Exploración de Recursos Minerales e Hidrocarburos",
      "Hidrogeología, Sismotectónica y Riesgos Geológicos",
    ],
    departments: [
      {
        name: "Departamento de Geología General",
        focus: "Geología física, mineralogía, petrología, estratigrafía, sedimentología y cartografía geológica.",
      },
      {
        name: "Departamento de Geomecánica",
        focus: "Mecánica de rocas y suelos, estabilidad de taludes, obras subterráneas y caracterización de macizos rocosos.",
      },
      {
        name: "Departamento de Geología Aplicada",
        focus: "Hidrogeología, exploración de recursos minerales y energéticos, geofísica y evaluación de amenazas geológicas.",
      },
    ],
    careerPaths: [
      "Estudios geotécnicos para obras civiles, túneles, presas y vialidad",
      "Exploración y evaluación de recursos minerales, petróleo y gas",
      "Hidrogeología, gestión de acuíferos y estudios de impacto ambiental",
      "Evaluación de amenazas sísmicas, deslizamientos y ordenamiento territorial",
    ],
    futureModules: [
      {
        title: "Planificador de Horarios y Prelaciones",
        description: "Armado de horario preliminar con la oferta de EIG, detección de choques y chequeo de prelaciones.",
        status: "Próximamente",
      },
      {
        title: "Flujogramas, Mapas y Guías de Campo",
        description: "Malla curricular descargable, cronogramas de salidas de campo y recursos de apoyo.",
        status: "En preparación",
      },
      {
        title: "Solicitudes OREFI de Geológica",
        description: "Guías de requisitos y futuras planillas digitales 24/7 para trámites de la escuela.",
        status: "Próximamente",
      },
    ],
  },
];

export function getSchoolBySlug(slug: string): EngineeringSchool | undefined {
  return ENGINEERING_SCHOOLS.find((school) => school.slug === slug);
}
