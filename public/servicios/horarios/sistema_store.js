// =========================================================================
// CLIENTE API REST (Next.js + SQLite — IngeULA / OREFI)
// =========================================================================

(function (global) {
    const API_BASE = '/api/horarios';
    const ROMAN_SEMESTERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    let cachedUser = null;

    // Catálogo orientativo de materias por escuela para autocompletado en el Gestor
    const PENSUM_BY_SCHOOL = {
        electrica: global.PENSUM_CATALOG || {
            1: ['Cálculo 10', 'Química 11', 'Sist. de Representación 10', 'Desarrollo de Destrezas / Intro'],
            2: ['Cálculo 20', 'Física 11', 'Sist. de Representación 20', 'Estadística'],
            3: ['Cálculo 30', 'Física 21', 'Lab. Física General', 'Electricidad y Magnetismo', 'Programación Digital'],
            4: ['Cálculo 40', 'Mecánica Racional', 'Introducción Ing. Eléctrica', 'Circuitos Eléctricos I', 'Redacción de Informes'],
            5: ['Matemáticas Especiales', 'Electrónica I', 'Fundamentos de Mediciones', 'Circuitos Eléctricos II', 'Sistemas Digitales'],
            6: ['Campos Electromagnéticos', 'Electrónica II', 'Lab. Electrónica I', 'Circuitos Eléctricos III', 'Lab. Sist. Digitales', 'Lab. Circuitos', 'Máquinas Eléctricas I'],
            7: ['Sistemas Lineales', 'Electrónica III', 'Lab. Electrónica II', 'Sistemas de Transmisión', 'Lab. Máquinas I', 'Máquinas Eléctricas II'],
            8: ['Comunicaciones I', 'Sistemas de Control', 'Lab. Electrónica III', 'Mediciones Eléctricas', 'Lab. Máquinas II', 'Sistemas de Potencia I'],
            9: ['Instalaciones Eléctricas', 'Lab. Control', 'Ingeniería Económica', 'Electiva I', 'Electiva II'],
            10: ['Relaciones Industriales', 'Electiva III', 'Electiva IV', 'Trabajo de Grado']
        },
        basica: {
            1: ['Cálculo 10', 'Química 11', 'Sistemas de Representación 10', 'Introducción a la Ingeniería'],
            2: ['Cálculo 20', 'Física 11', 'Sistemas de Representación 20', 'Álgebra Lineal'],
            3: ['Cálculo 30', 'Física 21', 'Lab. Física General', 'Programación Digital 10', 'Estadística'],
            4: ['Cálculo 40', 'Mecánica Racional', 'Matemáticas Especiales', 'Redacción de Informes Técnicos']
        },
        mecanica: {
            4: ['Mecánica Racional', 'Termodinámica I', 'Ciencia de los Materiales'],
            5: ['Mecánica de Sólidos I', 'Mecánica de Fluidos I', 'Termodinámica II', 'Procesos de Manufactura I'],
            6: ['Mecánica de Sólidos II', 'Transferencia de Calor', 'Dinámica de Máquinas', 'Elementos de Máquinas I'],
            7: ['Elementos de Máquinas II', 'Turbomáquinas', 'Vibraciones Mecánicas', 'Control Automático'],
            8: ['Diseño Mecánico', 'Plantas Térmicas', 'Refrigeración y Aire Acondicionado'],
            9: ['Mantenimiento Industrial', 'Ingeniería Económica', 'Electiva Técnica I'],
            10: ['Trabajo de Grado', 'Electiva Técnica II']
        },
        civil: {
            4: ['Mecánica Racional', 'Topografía I', 'Geología General'],
            5: ['Resistencia de Materiales I', 'Mecánica de Fluidos', 'Materiales de Construcción', 'Topografía II'],
            6: ['Análisis Estructural I', 'Hidrología', 'Mecánica de Suelos I', 'Vialidad I'],
            7: ['Concreto Armado I', 'Hidráulica Aplicada', 'Mecánica de Suelos II', 'Vialidad II'],
            8: ['Concreto Armado II', 'Estructuras Metálicas', 'Ingeniería Sanitaria I', 'Fundaciones'],
            9: ['Ingeniería Sísmica', 'Pavimentos', 'Gerencia de Obras'],
            10: ['Trabajo Especial de Grado', 'Electiva Civil']
        },
        sistemas: {
            4: ['Programación II', 'Estructuras Discretas', 'Teoría de Sistemas'],
            5: ['Estructuras de Datos', 'Arquitectura del Computador', 'Investigación de Operaciones I', 'Probabilidad y Estadística'],
            6: ['Bases de Datos', 'Sistemas Operativos', 'Investigación de Operaciones II', 'Modelado de Sistemas'],
            7: ['Ingeniería de Software', 'Redes de Computadores', 'Simulación de Sistemas', 'Control de Sistemas'],
            8: ['Inteligencia Artificial', 'Sistemas Distribuidos', 'Sistemas de Información'],
            9: ['Gerencia de Proyectos', 'Seguridad Informática', 'Electiva de Sistemas I'],
            10: ['Trabajo de Grado', 'Electiva de Sistemas II']
        },
        geologica: {
            4: ['Geología Física', 'Mineralogía', 'Topografía Geológica'],
            5: ['Petrología Ígnea y Metamórfica', 'Sedimentología', 'Geología Estructural I'],
            6: ['Estratigrafía', 'Paleontología', 'Geología Estructural II', 'Geoquímica'],
            7: ['Geofísica Aplicada', 'Hidrogeología', 'Geología de Campo I', 'Yacimientos Minerales'],
            8: ['Geología del Petróleo', 'Geotecnia', 'Sensores Remotos'],
            9: ['Geología de Venezuela', 'Evaluación de Recursos', 'Electiva Geológica I'],
            10: ['Trabajo Especial de Grado', 'Electiva Geológica II']
        },
        quimica: {
            4: ['Química Orgánica I', 'Balance de Materia y Energía', 'Fisicoquímica I'],
            5: ['Termodinámica Química I', 'Fenómenos de Transporte I', 'Fisicoquímica II', 'Química Analítica'],
            6: ['Termodinámica Química II', 'Transferencia de Calor', 'Transferencia de Masa I', 'Cinética Química'],
            7: ['Operaciones Unitarias I', 'Diseño de Reactores', 'Control de Procesos'],
            8: ['Operaciones Unitarias II', 'Diseño de Plantas Químicas', 'Ingeniería Ambiental'],
            9: ['Simulación de Procesos', 'Ingeniería Económica', 'Electiva Química I'],
            10: ['Trabajo Especial de Grado', 'Electiva Química II']
        }
    };

    function buildOfficialMilestonesTemplate(code, prevCode, nextCode) {
        const p = code || 'B-2026';
        const prev = prevCode || 'A-2026';
        const next = nextCode || 'A-2027';
        return [
            { desc: `Inscripciones vía web para el período ${p}.`, start: '', end: '', highlight: true },
            { desc: 'Solicitudes de Excepciones Académicas (Exceso de U.C., Horas de Colisión, Rompimiento de Prelación, Paralelos, Régimen especial)', start: '', end: '', highlight: false },
            { desc: 'Solicitudes de inscripción de Trabajo de Grado y Pasantías.', start: '', end: '', highlight: false },
            { desc: `Inicio de Actividades Docentes ${p}`, start: '', end: '', highlight: true },
            { desc: 'Recepción de expedientes de ingreso (Traslado, Equivalencia de Egresados, Cambios de Opción Interno y Cambios de Núcleo).', start: '', end: '', highlight: false },
            { desc: `Fecha Límite Cierre de PRC de Trabajo de Grado y Pasantías del período ${prev}.`, start: '', end: '', highlight: false },
            { desc: 'Apertura del proceso de Retiro de Asignaturas.', start: '', end: '', highlight: false },
            { desc: 'Inscripción de Excepciones aprobadas (Exceso de U.C., Horas de Colisión, etc.).', start: '', end: '', highlight: false },
            { desc: 'Evaluación de las Solicitudes de Ingreso (Traslado, Equivalencia de Egresado, Cambios de Opción / de Núcleo).', start: '', end: '', highlight: false },
            { desc: `Inactivar estudiantes sin carga académica período ${p}.`, start: '', end: '', highlight: false },
            { desc: 'Trámites de Permanencia (Diferimiento de Inicio de Clases, Renovación de Cupo, Recuperación de Cupo, Reincorporación por Causas no Imputables (estudiantes inactivos mayor a 24 meses)).', start: '', end: '', highlight: false },
            { desc: 'Fecha límite para inscripción de Trabajo Especial de Grado y/o Pasantías, por parte de los coordinadores de inscripción.', start: '', end: '', highlight: false },
            { desc: 'Auditoría de inscripciones, con listados de excepciones académicas aprobadas.', start: '', end: '', highlight: false },
            { desc: 'Formalización de cambios de opción y cambios de núcleo aprobados.', start: '', end: '', highlight: false },
            { desc: 'Cierre del proceso para Retiro de Asignaturas.', start: '', end: '', highlight: true },
            { desc: `Configuración de Nuevo Período Lectivo (${next}) en el sistema ULA-SIRE.`, start: '', end: '', highlight: false },
            { desc: `Reincorporaciones próximo período ${next} (Estudiantes con inactividad menor a 24 meses).`, start: '', end: '', highlight: false },
            { desc: `Finalización de Actividades Docentes ${p}`, start: '', end: '', highlight: true },
            { desc: `Cierre y Firmas de las Planillas de Registro de Calificaciones del Período ${p}.`, start: '', end: '', highlight: false }
        ];
    }

    async function apiRequest(path, options = {}) {
        const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
        const resp = await fetch(`${API_BASE}${path}`, {
            credentials: 'same-origin',
            cache: 'no-store',
            ...options,
            headers
        });
        if (resp.status === 204) return null;

        let data = null;
        try { data = await resp.json(); } catch { data = null; }

        if (!resp.ok) {
            let msg = `Error HTTP ${resp.status}`;
            if (data && data.detail) {
                if (typeof data.detail === 'string') msg = data.detail;
                else if (data.detail.message) msg = data.detail.message;
                else if (Array.isArray(data.detail)) msg = data.detail.map(e => e.msg).join('; ');
            } else if (data && data.error) {
                msg = data.error;
            }
            const err = new Error(msg);
            err.status = resp.status;
            err.payload = data;
            throw err;
        }
        return data;
    }

    // --- Auth unificada con IngeULA (cookie HTTP-only ingeula_session) ---
    async function verifySession() {
        try {
            const user = await apiRequest('/me');
            cachedUser = user;
            return user;
        } catch {
            cachedUser = null;
            return null;
        }
    }

    function getCachedSession() {
        return cachedUser;
    }

    async function logout() {
        cachedUser = null;
        try {
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
        } catch { /* noop */ }
    }

    // --- Público ---
    const getSchools = (period = null) =>
        apiRequest(period ? `/schools?period=${encodeURIComponent(period)}` : '/schools');
    const getPeriods = () => apiRequest('/periods');
    const getSchedule = (schoolId, periodCode) =>
        apiRequest(`/schedules/${encodeURIComponent(schoolId)}/${encodeURIComponent(periodCode)}`);

    // --- OREFI / Super Admin ---
    const createPeriod = (payload) => apiRequest('/orefi/periods', { method: 'POST', body: JSON.stringify(payload) });
    const updatePeriod = (code, payload) => apiRequest(`/orefi/periods/${encodeURIComponent(code)}`, { method: 'PUT', body: JSON.stringify(payload) });
    const updatePeriodStatus = (code, status) => apiRequest(`/orefi/periods/${encodeURIComponent(code)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    const deletePeriod = (code) => apiRequest(`/orefi/periods/${encodeURIComponent(code)}`, { method: 'DELETE' });

    const getUsers = () => apiRequest('/orefi/users');
    const createUser = (payload) => apiRequest('/orefi/users', { method: 'POST', body: JSON.stringify(payload) });
    const updateUser = (id, payload) => apiRequest(`/orefi/users/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
    const toggleUserActive = (id, active) => apiRequest(`/orefi/users/${encodeURIComponent(id)}/active`, { method: 'PATCH', body: JSON.stringify({ active }) });
    const deleteUser = (id) => apiRequest(`/orefi/users/${encodeURIComponent(id)}`, { method: 'DELETE' });

    const getMonitor = (periodCode) => apiRequest(`/orefi/monitor/${encodeURIComponent(periodCode)}`);
    const getBackup = () => apiRequest('/orefi/backup');

    // --- Horarios (Secretaría / Admin de Escuela / Super Admin) ---
    const createCourse = (schoolId, periodCode, payload) =>
        apiRequest(`/schedules/${encodeURIComponent(schoolId)}/${encodeURIComponent(periodCode)}/courses`, {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    const updateCourse = (schoolId, periodCode, courseId, payload) =>
        apiRequest(`/schedules/${encodeURIComponent(schoolId)}/${encodeURIComponent(periodCode)}/courses/${encodeURIComponent(courseId)}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        });
    const deleteCourse = (schoolId, periodCode, courseId) =>
        apiRequest(`/schedules/${encodeURIComponent(schoolId)}/${encodeURIComponent(periodCode)}/courses/${encodeURIComponent(courseId)}`, {
            method: 'DELETE'
        });
    const clearSemester = (schoolId, periodCode, semesterNum) =>
        apiRequest(`/schedules/${encodeURIComponent(schoolId)}/${encodeURIComponent(periodCode)}/semesters/${encodeURIComponent(semesterNum)}`, {
            method: 'DELETE'
        });
    const bulkImportCourses = (schoolId, periodCode, payload) =>
        apiRequest(`/schedules/${encodeURIComponent(schoolId)}/${encodeURIComponent(periodCode)}/bulk-import`, {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    const copyFromPeriod = (schoolId, periodCode, sourcePeriod) =>
        apiRequest(`/schedules/${encodeURIComponent(schoolId)}/${encodeURIComponent(periodCode)}/copy-from/${encodeURIComponent(sourcePeriod)}`, {
            method: 'POST'
        });
    const replaceSchedule = (schoolId, periodCode, semesters) =>
        apiRequest(`/schedules/${encodeURIComponent(schoolId)}/${encodeURIComponent(periodCode)}/replace`, {
            method: 'PUT',
            body: JSON.stringify({ semesters })
        });

    // --- Utilidades de presentación ---
    function formatDateVE(isoDate) {
        if (!isoDate) return '—';
        const parts = String(isoDate).split('-');
        if (parts.length !== 3) return isoDate;
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    function getStatusMeta(status) {
        if (status === 'planning') {
            return { label: 'En Planificación (Carga Abierta)', short: 'Carga Abierta', badgeClass: 'bg-blue-100 text-blue-800 border-blue-200' };
        }
        if (status === 'active') {
            return { label: 'Vigente / En Curso', short: 'Vigente', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
        }
        return { label: 'Cerrado (Solo Lectura)', short: 'Cerrado', badgeClass: 'bg-slate-200 text-slate-700 border-slate-300' };
    }

    global.ULA_API = {
        ROMAN_SEMESTERS,
        PENSUM_BY_SCHOOL,
        buildOfficialMilestonesTemplate,
        verifySession,
        getCachedSession,
        logout,
        getSchools,
        getPeriods,
        getSchedule,
        createPeriod,
        updatePeriod,
        updatePeriodStatus,
        deletePeriod,
        getUsers,
        createUser,
        updateUser,
        toggleUserActive,
        deleteUser,
        getMonitor,
        getBackup,
        createCourse,
        updateCourse,
        deleteCourse,
        clearSemester,
        bulkImportCourses,
        copyFromPeriod,
        replaceSchedule,
        formatDateVE,
        getStatusMeta
    };
})(window);
