export interface HeroSlide {
  id: string;
  shortLabel: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta: {
    label: string;
    href: string;
  };
}

export interface FacultyMetric {
  value: string;
  label: string;
  detail: string;
}

export interface NewsItem {
  id: string;
  category: string;
  date: string;
  title: string;
  excerpt: string;
  image: string;
  href: string;
  featured?: boolean;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "centro-estudiantil",
    shortLabel: "IngeULA",
    badge: "Plataforma Estudiantil Independiente · Comunidad FI-ULA",
    title: "Trámites estudiantiles, información y repositorio de escuelas en un solo lugar.",
    description:
      "IngeULA no es el portal oficial de la Facultad: es una plataforma creada para apoyar a los estudiantes de Ingeniería ULA con avisos, repositorios por escuela, trámites OREFI 24/7 (en proyección) y herramientas de planificación académica.",
    image: "/images/hero-campus.jpg",
    imageAlt:
      "Entorno universitario en La Hechicera, Mérida, sede de la comunidad estudiantil de Ingeniería ULA",
    primaryCta: {
      label: "Repositorio por Escuela",
      href: "/#escuelas",
    },
    secondaryCta: {
      label: "Ver Trámites OREFI 24/7",
      href: "/tramites-orefi",
    },
  },
  {
    id: "orefi-digital",
    shortLabel: "OREFI 24/7",
    badge: "En Proyección · Digitalización de Trámites OREFI",
    title: "Hacia una oficina de trámites OREFI abierta 24/7 para los estudiantes.",
    description:
      "Proyectamos digitalizar las solicitudes que hoy requieren presencia en taquilla de la OREFI: constancias, retiros, casos especiales y seguimiento en línea, con guías claras de requisitos.",
    image: "/images/school-civil.jpg",
    imageAlt:
      "Estudiantes de Ingeniería ULA organizando trámites y documentación académica",
    primaryCta: {
      label: "Explorar Trámites OREFI",
      href: "/tramites-orefi",
    },
    secondaryCta: {
      label: "Cómo funcionará",
      href: "/#tramites-orefi",
    },
  },
  {
    id: "planificador-horarios",
    shortLabel: "Horarios",
    badge: "Próximamente · Herramienta por Escuela",
    title: "Planificador de horarios preliminares con detección de colisiones y prelaciones.",
    description:
      "Cada escuela contará con su propia sección de planificación: al publicarse la oferta de materias podrás armar tu horario preliminar, evitar choques de hora y verificar si cumples las prelaciones.",
    image: "/images/school-sistemas.jpg",
    imageAlt:
      "Estudiantes planificando asignaturas y horarios académicos en computadora",
    primaryCta: {
      label: "Ver herramienta de horarios",
      href: "/#herramientas",
    },
    secondaryCta: {
      label: "Ir a mi Escuela",
      href: "/escuelas",
    },
  },
  {
    id: "repositorio-escuelas",
    shortLabel: "Repositorio",
    badge: "Medio de Información · 6 Escuelas de Ingeniería",
    title: "Flujogramas, PDFs, comunicados y material clave organizado por escuela.",
    description:
      "Consulta el espacio dedicado de Sistemas, Eléctrica, Civil, Mecánica, Química y Geológica para descargar flujogramas, ver videos explicativos y seguir anuncios relevantes de tu carrera.",
    image: "/images/school-electrica.jpg",
    imageAlt:
      "Repositorio académico y recursos técnicos para estudiantes de Ingeniería ULA",
    primaryCta: {
      label: "Ver avisos y cartelera",
      href: "/#noticias",
    },
    secondaryCta: {
      label: "Directorio de Escuelas",
      href: "/escuelas",
    },
  },
];

export const FACULTY_METRICS: FacultyMetric[] = [
  {
    value: "6 Escuelas",
    label: "Repositorios Dedicados",
    detail: "Flujogramas, PDFs, comunicados y recursos de cada carrera",
  },
  {
    value: "24/7",
    label: "OREFI Digital (Proyectado)",
    detail: "Digitalización de solicitudes presenciales sin horarios de taquilla",
  },
  {
    value: "0 Choques",
    label: "Planificador de Horarios",
    detail: "Sección por escuela para validar colisiones y prelaciones (Próximamente)",
  },
  {
    value: "Estudiantil",
    label: "Medio de Información",
    detail: "Sitio de apoyo independiente — no sustituye al portal oficial FI-ULA",
  },
];

export const PLANNER_PILLARS = [
  {
    tag: "Oferta Académica",
    title: "Carga de Ofertas y Secciones por Escuela",
    description:
      "Cuando se publique la oferta de materias de cada período, podrás explorar las asignaturas, secciones y bloques horarios específicos de tu escuela.",
    metric: "Integrado por Escuela",
  },
  {
    tag: "Sin Choques",
    title: "Detector Automático de Colisiones",
    description:
      "Arma un horario preliminar semanal combinando clases, prácticas y laboratorios con alertas inmediatas si dos materias se solapan en el mismo bloque.",
    metric: "Horario Preliminar Visual",
  },
  {
    tag: "Malla y Reglas",
    title: "Verificación del Sistema de Prelaciones",
    description:
      "Comprueba automáticamente qué asignaturas te permite cursar el sistema de prelaciones de tu pensum antes de llegar al momento de la inscripción.",
    metric: "Validación de Prelaciones",
  },
];

export const FACULTY_NEWS: NewsItem[] = [
  {
    id: "plataforma-estudiantil-ingeula",
    category: "Plataforma",
    date: "Enfoque Estudiantil",
    title: "IngeULA: centro de trámites estudiantiles, repositorio e información de escuelas",
    excerpt:
      "Una iniciativa de apoyo independiente para estudiantes de Ingeniería ULA que centraliza flujogramas, comunicados por escuela, guía OREFI y herramientas académicas.",
    image: "/images/hero-campus.jpg",
    href: "/escuelas",
    featured: true,
  },
  {
    id: "proyecto-orefi-24-7",
    category: "Trámites OREFI",
    date: "En Proyección",
    title: "Hoja de ruta para digitalizar trámites presenciales de la OREFI 24/7",
    excerpt:
      "Conoce los procesos estudiantiles contemplados para gestión digital: constancias, retiros, adiciones, casos especiales, prelaciones y seguimiento en línea.",
    image: "/images/school-civil.jpg",
    href: "/tramites-orefi",
  },
  {
    id: "planificador-horarios-escuela",
    category: "Herramientas",
    date: "Próximamente",
    title: "Cada escuela ya cuenta con su sección reservada para el Planificador de Horarios",
    excerpt:
      "Próximamente podrás armar tu horario preliminar con las ofertas vigentes para detectar colisiones y verificar prelaciones antes de inscribirte.",
    image: "/images/school-sistemas.jpg",
    href: "/#herramientas",
  },
];
