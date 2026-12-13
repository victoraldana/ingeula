export interface ElectricaCourseItem {
  id: string;
  name: string;
  semester: number;
  uc: number;
  prereqs: string[];
  ucReq: number;
  isSpecialCommunity?: boolean;
}

export interface ElectricaElectiveItem {
  id: string;
  name: string;
  department: string;
  uc: number;
  prereqs: string[];
  prereqLabel: string;
}

export type ElectricaCurriculumItem =
  | (ElectricaCourseItem & { department?: undefined })
  | (ElectricaElectiveItem & { semester?: undefined; isSpecialCommunity?: undefined });

export const ROMAN_NUMERALS = [
  "",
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

export const VALID_SEMESTERS = [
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

export const ELECTRICA_COURSES: ElectricaCourseItem[] = [
  { id: "calc10", name: "Cálculo 10", semester: 1, uc: 6, prereqs: [], ucReq: 0 },
  { id: "quim11", name: "Química 11", semester: 1, uc: 4, prereqs: [], ucReq: 0 },
  { id: "sisrep10", name: "Sistemas de Representación 10", semester: 1, uc: 4, prereqs: [], ucReq: 0 },
  { id: "hum", name: "Humanidades (Cienc. Tecnolog.)", semester: 1, uc: 3, prereqs: [], ucReq: 0 },

  { id: "calc20", name: "Cálculo 20", semester: 2, uc: 6, prereqs: ["calc10"], ucReq: 0 },
  { id: "fis10", name: "Física 10", semester: 2, uc: 5, prereqs: ["calc10"], ucReq: 0 },
  { id: "sisrep20", name: "Sistemas de Representación 20", semester: 2, uc: 4, prereqs: ["sisrep10"], ucReq: 0 },
  { id: "estad", name: "Estadística", semester: 2, uc: 4, prereqs: ["calc10"], ucReq: 0 },

  { id: "calc30", name: "Cálculo 30", semester: 3, uc: 6, prereqs: ["calc20"], ucReq: 0 },
  { id: "fis20", name: "Física 20", semester: 3, uc: 5, prereqs: ["calc20", "fis10"], ucReq: 0 },
  { id: "labfis", name: "Laboratorio de Física General", semester: 3, uc: 2, prereqs: ["fis10", "estad"], ucReq: 0 },
  { id: "elecmag", name: "Electricidad y Magnetismo", semester: 3, uc: 5, prereqs: ["calc20", "fis10"], ucReq: 0 },
  { id: "prog10", name: "Programación Digital 10", semester: 3, uc: 4, prereqs: ["calc20"], ucReq: 0 },

  { id: "calc40", name: "Cálculo 40", semester: 4, uc: 6, prereqs: ["calc30"], ucReq: 0 },
  { id: "mecrac", name: "Mecánica Racional", semester: 4, uc: 5, prereqs: ["calc30", "fis20"], ucReq: 0 },
  { id: "introie", name: "Introducción a la Ingeniería Eléctrica", semester: 4, uc: 3, prereqs: ["labfis", "elecmag"], ucReq: 0 },
  { id: "cir1", name: "Circuitos Eléctricos I", semester: 4, uc: 5, prereqs: ["calc30", "elecmag"], ucReq: 0 },
  { id: "redac", name: "Redacción de Informes", semester: 4, uc: 3, prereqs: [], ucReq: 50 },

  { id: "matesp", name: "Matemáticas Especiales", semester: 5, uc: 5, prereqs: ["calc40"], ucReq: 0 },
  { id: "elec1", name: "Electrónica I", semester: 5, uc: 4, prereqs: ["fis20", "cir1"], ucReq: 0 },
  { id: "fundmed", name: "Fundamentos de las Mediciones", semester: 5, uc: 4, prereqs: ["introie", "cir1"], ucReq: 0 },
  { id: "cir2", name: "Circuitos Eléctricos II", semester: 5, uc: 4, prereqs: ["calc40", "cir1"], ucReq: 0 },
  { id: "sisdig", name: "Sistemas Digitales", semester: 5, uc: 4, prereqs: ["cir1"], ucReq: 0 },

  { id: "campos", name: "Campos Electromagnéticos", semester: 6, uc: 5, prereqs: ["matesp", "cir2"], ucReq: 0 },
  { id: "elec2", name: "Electrónica II", semester: 6, uc: 4, prereqs: ["elec1", "cir2"], ucReq: 0 },
  { id: "labelec1", name: "Laboratorio Electrónica I", semester: 6, uc: 2, prereqs: ["elec1", "fundmed"], ucReq: 0 },
  { id: "cir3", name: "Circuitos Eléctricos III", semester: 6, uc: 4, prereqs: ["cir2"], ucReq: 0 },
  { id: "labcir", name: "Laboratorio de Circuitos", semester: 6, uc: 2, prereqs: ["fundmed", "cir2"], ucReq: 0 },
  { id: "maq1", name: "Máquinas Eléctricas I", semester: 6, uc: 5, prereqs: ["mecrac", "cir2"], ucReq: 0 },
  { id: "indsc", name: "Inducción al Servicio Comunitario", semester: 6, uc: 0, prereqs: ["redac"], ucReq: 95, isSpecialCommunity: true },

  { id: "sislin", name: "Sistemas Lineales", semester: 7, uc: 4, prereqs: ["matesp", "cir2"], ucReq: 0 },
  { id: "elec3", name: "Electrónica III", semester: 7, uc: 4, prereqs: ["elec2", "sisdig"], ucReq: 0 },
  { id: "labelec2", name: "Laboratorio Electrónica II", semester: 7, uc: 2, prereqs: ["elec2", "labelec1"], ucReq: 0 },
  { id: "sistrans", name: "Sistemas de Transmisión", semester: 7, uc: 4, prereqs: ["campos", "cir3"], ucReq: 0 },
  { id: "labmaq1", name: "Laboratorio Máquinas Eléctricas I", semester: 7, uc: 2, prereqs: ["labcir", "maq1"], ucReq: 0 },
  { id: "maq2", name: "Máquinas Eléctricas II", semester: 7, uc: 5, prereqs: ["cir3", "maq1"], ucReq: 0 },
  { id: "servcom", name: "Servicio Comunitario", semester: 7, uc: 0, prereqs: ["indsc"], ucReq: 95, isSpecialCommunity: true },

  { id: "com1", name: "Comunicaciones I", semester: 8, uc: 4, prereqs: ["sislin"], ucReq: 0 },
  { id: "siscon", name: "Sistemas de Control", semester: 8, uc: 4, prereqs: ["sislin"], ucReq: 0 },
  { id: "labelec3", name: "Laboratorio Electrónica III", semester: 8, uc: 2, prereqs: ["elec3", "labelec2", "labcir"], ucReq: 0 },
  { id: "medelec", name: "Mediciones Eléctricas", semester: 8, uc: 4, prereqs: ["labcir", "maq1"], ucReq: 0 },
  { id: "labmaq2", name: "Laboratorio de Máquinas Eléctricas II", semester: 8, uc: 2, prereqs: ["labmaq1", "maq2"], ucReq: 0 },
  { id: "sispot1", name: "Sistemas de Potencia I", semester: 8, uc: 4, prereqs: ["sistrans", "maq2"], ucReq: 0 },

  { id: "instelec", name: "Instalaciones Eléctricas", semester: 9, uc: 5, prereqs: ["medelec"], ucReq: 140 },
  { id: "labcon", name: "Laboratorio de Control", semester: 9, uc: 2, prereqs: ["siscon", "labelec2"], ucReq: 0 },
  { id: "ingecon", name: "Ingeniería Económica", semester: 9, uc: 4, prereqs: [], ucReq: 140 },

  { id: "relind", name: "Relaciones Industriales", semester: 10, uc: 3, prereqs: [], ucReq: 160 },
  { id: "trabgrado", name: "Trabajo de Grado", semester: 10, uc: 8, prereqs: ["servcom", "instelec", "labcon", "sispot1"], ucReq: 160 },
];

export const ELECTRICA_ELECTIVES: ElectricaElectiveItem[] = [
  { id: "elec_inst_ind", name: "Instrumentación Industrial", department: "Departamento de Circuitos y Medidas", uc: 4, prereqs: ["medelec"], prereqLabel: "MEDICIONES ELÉCTRICAS" },
  { id: "elec_inst_bio", name: "Instrumentación Biomédica", department: "Departamento de Circuitos y Medidas", uc: 4, prereqs: ["elec2"], prereqLabel: "ELECTRÓNICA II" },
  { id: "elec_inst_int", name: "Instrumentación Inteligente", department: "Departamento de Circuitos y Medidas", uc: 4, prereqs: ["medelec", "sisdig"], prereqLabel: "MED. ELÉCTRICAS Y SIST. DIGITALES" },

  { id: "elec_micro", name: "Microprocesadores", department: "Departamento de Electrónica", uc: 4, prereqs: ["sisdig"], prereqLabel: "SISTEMAS DIGITALES" },
  { id: "elec_telef", name: "Telefonía", department: "Departamento de Electrónica", uc: 4, prereqs: ["com1"], prereqLabel: "COMUNICACIONES I" },
  { id: "elec_trans_opt", name: "Transmisión Óptica", department: "Departamento de Electrónica", uc: 4, prereqs: ["com1"], prereqLabel: "COMUNICACIONES I" },
  { id: "elec_radio", name: "Radio Enlaces", department: "Departamento de Electrónica", uc: 4, prereqs: ["com1"], prereqLabel: "COMUNICACIONES I" },

  { id: "elec_const_lin", name: "Construcción de Líneas", department: "Departamento de Potencia", uc: 4, prereqs: ["sistrans"], prereqLabel: "SISTEMAS DE TRANSMISIÓN" },
  { id: "elec_ctrl_mot", name: "Control de Motores Eléctricos", department: "Departamento de Potencia", uc: 4, prereqs: ["maq2"], prereqLabel: "MÁQUINAS ELÉCTRICAS II" },
  { id: "elec_maq3", name: "Máquinas Eléctricas III", department: "Departamento de Potencia", uc: 4, prereqs: ["maq2"], prereqLabel: "MÁQUINAS ELÉCTRICAS II" },
  { id: "elec_sist_dist", name: "Sistemas de Distribución", department: "Departamento de Potencia", uc: 4, prereqs: ["sistrans"], prereqLabel: "SISTEMAS DE TRANSMISIÓN" },
  { id: "elec_sispot2", name: "Sistemas de Potencia II", department: "Departamento de Potencia", uc: 4, prereqs: ["sispot1"], prereqLabel: "SISTEMAS DE POTENCIA I" },
  { id: "elec_sist_prot", name: "Sistemas de Protección", department: "Departamento de Potencia", uc: 4, prereqs: ["sispot1"], prereqLabel: "SISTEMAS DE POTENCIA I" },
  { id: "elec_subest", name: "Subestaciones Eléctricas", department: "Departamento de Potencia", uc: 4, prereqs: ["sispot1"], prereqLabel: "SISTEMAS DE POTENCIA I" },
  { id: "elec_centrales", name: "Centrales Eléctricas", department: "Departamento de Potencia", uc: 4, prereqs: ["maq2"], prereqLabel: "MÁQUINAS ELÉCTRICAS II" },
  { id: "elec_lumino", name: "Luminotecnia", department: "Departamento de Potencia", uc: 4, prereqs: ["instelec"], prereqLabel: "INSTALACIONES ELÉCTRICAS" },
];

export const ELECTRICA_ELECTIVE_DEPARTMENTS = [
  "Departamento de Circuitos y Medidas",
  "Departamento de Electrónica",
  "Departamento de Potencia",
] as const;

export const ELECTRICA_ITEM_MAP: Record<string, ElectricaCurriculumItem> = {};
for (const c of ELECTRICA_COURSES) {
  ELECTRICA_ITEM_MAP[c.id] = c;
}
for (const e of ELECTRICA_ELECTIVES) {
  ELECTRICA_ITEM_MAP[e.id] = e;
}

export function getElectricaItemById(id: string): ElectricaCurriculumItem | undefined {
  return ELECTRICA_ITEM_MAP[id];
}
