// Datos compartidos entre index.html (Vista Estudiante) y gestor_horarios.html (Cargador por Semestre)
// Reemplaza este archivo con el exportado desde gestor_horarios.html para actualizar los horarios publicados.

window.HORARIOS_CONFIG = {
    period: "A-2026",
    updatedAt: "2026-01-01T00:00:00.000Z"
};

window.DEFAULT_SEMESTER_DATA = [
    {
        name: "I SEMESTRE",
        courses: []
    },
    {
        name: "II SEMESTRE",
        courses: [
            {
                id: "2-1",
                name: "Sistemas de Representación 20 (Sec 01)",
                prof: "Pedro Araujo Gómez",
                blocks: [
                    { d: 1, s: 13, e: 17, loc: "02_02_2N-06" },
                    { d: 6, s: 15, e: 17, loc: "01_01_AV-01" }
                ]
            },
            {
                id: "2-2",
                name: "Mecánica Racional (Sec 01)",
                prof: "Nava P., Gerardo E.",
                blocks: [
                    { d: 3, s: 7, e: 8, loc: "02_02_2N-02" },
                    { d: 3, s: 8, e: 9, loc: "02_02_2N-02" },
                    { d: 6, s: 8, e: 11, loc: "01_01_AV-05" }
                ]
            },
            {
                id: "2-3",
                name: "Mecánica Racional (Sec 02)",
                prof: "Chirinos, Liliana",
                blocks: [
                    { d: 2, s: 8, e: 10, loc: "02_02_2N-02" },
                    { d: 1, s: 17, e: 19, loc: "01_01_AV-01" },
                    { d: 5, s: 17, e: 18, loc: "01_01_AV-01" }
                ]
            },
            {
                id: "2-4",
                name: "Programación Digital 10 (Sec 01)",
                prof: "Pedroza, Frendy del C.",
                blocks: [
                    { d: 2, s: 8, e: 11, loc: "02_02_2N-06" },
                    { d: 5, s: 8, e: 11, loc: "02_02_2N-06" }
                ]
            },
            {
                id: "2-5",
                name: "Programación Digital 10 (Sec 02)",
                prof: "Ordoñez, Luis Manuel",
                blocks: [
                    { d: 2, s: 10, e: 13, loc: "02_02_2N-06" },
                    { d: 4, s: 17, e: 19, loc: "01_01_AV-05" }
                ]
            }
        ]
    },
    {
        name: "III SEMESTRE",
        courses: [
            {
                id: "3-1",
                name: "Electricidad y Magnetismo",
                prof: "Ana Arraiz",
                blocks: [{ d: 5, s: 10, e: 12, loc: "S-141" }]
            }
        ]
    },
    {
        name: "IV SEMESTRE",
        courses: [
            {
                id: "4-1",
                name: "Introducción Ing. Eléctrica",
                prof: "Pérez/Ostos/Mora",
                blocks: [{ d: 1, s: 10, e: 13, loc: "S-141" }]
            }
        ]
    },
    {
        name: "V SEMESTRE",
        courses: [
            {
                id: "5-1",
                name: "Circuitos Eléctricos I",
                prof: "Francisco Araujo",
                blocks: [
                    { d: 2, s: 15, e: 17, loc: "S-141" },
                    { d: 4, s: 14, e: 17, loc: "S-141" }
                ]
            },
            {
                id: "5-2",
                name: "Electrónica I",
                prof: "Joel Cáliz",
                blocks: [
                    { d: 4, s: 12, e: 14, loc: "Av. Tulio" },
                    { d: 5, s: 14, e: 16, loc: "Av. Tulio" }
                ]
            },
            {
                id: "5-3",
                name: "Fundamento de Mediciones",
                prof: "David Quintero",
                blocks: [
                    { d: 1, s: 10, e: 12, loc: "Teoría" },
                    { d: 3, s: 9, e: 10, loc: "Teoría" },
                    { d: 3, s: 10, e: 12, loc: "Lab Hechicera" }
                ]
            },
            {
                id: "5-4",
                name: "Circuitos Eléctricos II",
                prof: "Marco Molina",
                blocks: [
                    { d: 1, s: 7, e: 9, loc: "Postgrado" },
                    { d: 5, s: 9, e: 11, loc: "Postgrado" }
                ]
            },
            {
                id: "5-5",
                name: "Sistemas Digitales",
                prof: "Luis R. Araujo",
                blocks: [
                    { d: 2, s: 8, e: 10, loc: "Audiovisuales" },
                    { d: 4, s: 8, e: 10, loc: "Audiovisuales" }
                ]
            },
            {
                id: "5-6",
                name: "Matemáticas Especiales (Sec 01)",
                prof: "Armando Rafael Rodriguez Rodriguez",
                blocks: [
                    { d: 2, s: 8, e: 10, loc: "02_01_1O-09" },
                    { d: 4, s: 8, e: 10, loc: "02_01_1O-09" },
                    { d: 5, s: 8, e: 10, loc: "02_01_1O-09" }
                ]
            }
        ]
    },
    {
        name: "VI SEMESTRE",
        courses: [
            {
                id: "6-1",
                name: "Campos Electromagnéticos",
                prof: "Zulima Barboza",
                blocks: [{ d: 3, s: 8, e: 10, loc: "Av. Tulio" }]
            },
            {
                id: "6-2",
                name: "Electrónica II",
                prof: "Joel Cáliz",
                blocks: [
                    { d: 1, s: 14, e: 16, loc: "Av. Tulio" },
                    { d: 5, s: 9, e: 11, loc: "Av. Tulio" }
                ]
            },
            {
                id: "6-3",
                name: "Laboratorio Electrónica I",
                prof: "Manuel Rodríguez",
                blocks: [{ d: 2, s: 9, e: 12, loc: "Lab Hechicera" }]
            },
            {
                id: "6-4",
                name: "Circuitos Eléctricos III",
                prof: "Marco Molina",
                blocks: [
                    { d: 1, s: 9, e: 11, loc: "Postgrado" },
                    { d: 2, s: 7, e: 9, loc: "Postgrado" }
                ]
            },
            {
                id: "6-5",
                name: "Lab. Circuitos",
                prof: "Francisco Viloria",
                blocks: [{ d: 1, s: 11, e: 14, loc: "Lab Hechicera" }]
            },
            {
                id: "6-6",
                name: "Máquinas Eléctricas I",
                prof: "Carlos A. Muñoz",
                blocks: [
                    { d: 2, s: 13, e: 15, loc: "La Hechicera" },
                    { d: 4, s: 10, e: 12, loc: "S-141" }
                ]
            }
        ]
    },
    {
        name: "VII SEMESTRE",
        courses: [
            {
                id: "7-3",
                name: "Sistemas Lineales",
                prof: "Orlando Ostos",
                blocks: [
                    { d: 2, s: 10, e: 12, loc: "S-141" },
                    { d: 4, s: 10, e: 12, loc: "S-141" }
                ]
            },
            {
                id: "7-4",
                name: "Electrónica III (Sec 1)",
                prof: "Román Alí Contreras",
                blocks: [
                    { d: 2, s: 15, e: 17, loc: "S-141" },
                    { d: 4, s: 15, e: 17, loc: "S-141" }
                ]
            },
            {
                id: "7-5",
                name: "Electrónica III (Sec 2)",
                prof: "Alberto Medrano",
                blocks: [
                    { d: 2, s: 15, e: 17, loc: "Av. Tulio" },
                    { d: 4, s: 15, e: 17, loc: "Av. Tulio" }
                ]
            },
            {
                id: "7-6",
                name: "Lab. Electrónica II",
                prof: "Antonio Pérez",
                blocks: [{ d: 1, s: 9, e: 12, loc: "Lab Hechicera" }]
            },
            {
                id: "7-7",
                name: "Sist. Transmisión",
                prof: "Muñoz / Mora",
                blocks: [
                    { d: 1, s: 16, e: 18, loc: "Av. Tulio" },
                    { d: 3, s: 16, e: 18, loc: "Av. Tulio" }
                ]
            },
            {
                id: "7-8",
                name: "Lab. Máquinas I",
                prof: "Jesús Márquez",
                blocks: [{ d: 3, s: 8, e: 11, loc: "Av. Tulio" }]
            },
            {
                id: "7-9",
                name: "Máquinas Eléctricas II (Sec 01)",
                prof: "Pedro Omar Mora Mogollón",
                blocks: [
                    { d: 2, s: 13, e: 15, loc: "01_01_PSTG" },
                    { d: 4, s: 13, e: 15, loc: "01_01_PSTG" }
                ]
            }
        ]
    },
    {
        name: "VIII SEMESTRE",
        courses: [
            {
                id: "8-1",
                name: "Comunicaciones I",
                prof: "José R. Uzcátegui",
                blocks: [{ d: 3, s: 7, e: 9, loc: "Av. Tulio" }]
            },
            {
                id: "8-2",
                name: "Sistemas de Control",
                prof: "David Quintero",
                blocks: [
                    { d: 2, s: 8, e: 10, loc: "Lab Comp" },
                    { d: 4, s: 14, e: 16, loc: "Lab Comp" }
                ]
            },
            {
                id: "8-3",
                name: "Lab. Electrónica III",
                prof: "Alberto Medrano",
                blocks: [{ d: 4, s: 9, e: 12, loc: "Av. Don Tulio" }]
            },
            {
                id: "8-4",
                name: "Mediciones Eléctricas (Sec 01)",
                prof: "Oscar Enrique Blanco Ortiz",
                blocks: [
                    { d: 1, s: 8, e: 10, loc: "01_01_SAV" },
                    { d: 5, s: 8, e: 10, loc: "01_01_SAV" }
                ]
            },
            {
                id: "8-5",
                name: "Sistemas de Potencia I",
                prof: "Juan Carlos Muñoz",
                blocks: [
                    { d: 2, s: 17, e: 19, loc: "Lab Potencia" },
                    { d: 5, s: 17, e: 19, loc: "Lab Potencia" }
                ]
            }
        ]
    },
    {
        name: "IX SEMESTRE",
        courses: [
            {
                id: "9-1",
                name: "Lab. Control (Sec 01)",
                prof: "David Quintero",
                blocks: [{ d: 2, s: 14, e: 17, loc: "Lab Control" }]
            },
            {
                id: "9-2",
                name: "Ingeniería Económica",
                prof: "Maria D. Urriola",
                blocks: [
                    { d: 1, s: 8, e: 10, loc: "Av. Tulio" },
                    { d: 3, s: 8, e: 10, loc: "Av. Tulio" }
                ]
            },
            {
                id: "9-3",
                name: "Electiva I: Radioenlaces",
                prof: "Nelson Pérez",
                blocks: [{ d: 4, s: 13, e: 16, loc: "S-141" }]
            },
            {
                id: "9-4",
                name: "Electiva II: Inst. Inteligente",
                prof: "Francisco Viloria",
                blocks: [
                    { d: 2, s: 8, e: 10, loc: "S-141" },
                    { d: 5, s: 8, e: 10, loc: "S-141" }
                ]
            }
        ]
    },
    {
        name: "X SEMESTRE",
        courses: [
            {
                id: "10-1",
                name: "Relaciones Industriales",
                prof: "Maria D. Urriola",
                blocks: [{ d: 4, s: 9, e: 12, loc: "Av. Tulio" }]
            },
            {
                id: "10-2",
                name: "Electiva III: Inst. Industrial",
                prof: "Oscar Cárdenas",
                blocks: [
                    { d: 1, s: 10, e: 12, loc: "S-141" },
                    { d: 3, s: 10, e: 12, loc: "S-141" }
                ]
            },
            {
                id: "10-3",
                name: "Electiva IV: Control Motores",
                prof: "González/Mora",
                blocks: [
                    { d: 2, s: 18, e: 20, loc: "Don Tulio" },
                    { d: 4, s: 18, e: 20, loc: "Don Tulio" }
                ]
            },
            {
                id: "10-4",
                name: "Electiva VI: Microprocesadores",
                prof: "Luis R. Araujo",
                blocks: [
                    { d: 1, s: 10, e: 12, loc: "Audiovisuales" },
                    { d: 3, s: 10, e: 12, loc: "Audiovisuales" }
                ]
            },
            {
                id: "10-5",
                name: "Electiva VII: Transmisión Óptica",
                prof: "José R. Uzcátegui",
                blocks: [{ d: 1, s: 7, e: 10, loc: "S-141" }]
            },
            {
                id: "10-6",
                name: "Electiva XIX: Sist. Distribución",
                prof: "Márquez/Dávila",
                blocks: [
                    { d: 2, s: 8, e: 10, loc: "Hechicera" },
                    { d: 3, s: 13, e: 15, loc: "Hechicera" }
                ]
            },
            {
                id: "10-7",
                name: "Electiva VIII: Tópicos especiales de EM",
                prof: "Ana Arraiz",
                blocks: [{ d: 5, s: 8, e: 10, loc: "S-141" }]
            }
        ]
    }
];

// Catálogo base del Pensum (extraído de Flujograma_Ing_Electrica.html) para sugerencias rápidas al cargar materias
window.PENSUM_CATALOG = {
    1: ["Cálculo 10", "Química 11", "Sist. de Representación 10", "Desarrollo de Destrezas / Intro"],
    2: ["Cálculo 20", "Física 11", "Sist. de Representación 20", "Estadística"],
    3: ["Cálculo 30", "Física 21", "Lab. Física General", "Electricidad y Magnetismo", "Programación Digital"],
    4: ["Cálculo 40", "Mecánica Racional", "Introducción Ing. Eléctrica", "Circuitos Eléctricos I", "Redacción de Informes"],
    5: ["Matemáticas Especiales", "Electrónica I", "Fundamentos de Mediciones", "Circuitos Eléctricos II", "Sistemas Digitales"],
    6: ["Campos Electromagnéticos", "Electrónica II", "Lab. Electrónica I", "Circuitos Eléctricos III", "Lab. Sist. Digitales", "Lab. Circuitos", "Máquinas Eléctricas I", "Servicio Comunitario"],
    7: ["Sistemas Lineales", "Electrónica III", "Lab. Electrónica II", "Sistemas de Transmisión", "Lab. Máquinas I", "Máquinas Eléctricas II"],
    8: ["Comunicaciones I", "Sistemas de Control", "Lab. Electrónica III", "Mediciones Eléctricas", "Lab. Máquinas II", "Sistemas de Potencia I"],
    9: ["Instalaciones Eléctricas", "Lab. Control", "Ingeniería Económica", "Electiva I", "Electiva II"],
    10: ["Relaciones Industriales", "Electiva III", "Electiva IV", "Trabajo de Grado"]
};
