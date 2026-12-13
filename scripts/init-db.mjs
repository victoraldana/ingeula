import Database from "better-sqlite3";
import crypto from "crypto";
import fs from "fs";
import path from "path";

const dataDir = process.env.INGEULA_DATA_DIR?.trim() || path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "ingeula.db");
const legacyPath = path.join(dataDir, "portal-db.json");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

fs.mkdirSync(dataDir, { recursive: true });
const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("busy_timeout = 5000");
sqlite.pragma("foreign_keys = ON");

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    assigned_scopes TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    scope TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    cover_image TEXT,
    pinned INTEGER NOT NULL DEFAULT 0,
    author_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS resources (
    id TEXT PRIMARY KEY,
    scope TEXT NOT NULL,
    title TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    description TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_mime TEXT NOT NULL,
    file_size_bytes INTEGER,
    is_external INTEGER NOT NULL DEFAULT 0,
    author_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    scope TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    youtube_url TEXT NOT NULL,
    youtube_id TEXT NOT NULL,
    author_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS electrica_censo (
    cedula TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    semestre TEXT NOT NULL,
    correo TEXT NOT NULL,
    telefono TEXT NOT NULL,
    uc_aprobadas INTEGER NOT NULL DEFAULT 0,
    uc_cursando INTEGER NOT NULL DEFAULT 0,
    uc_solicitadas INTEGER NOT NULL DEFAULT 0,
    materias_regulares_aprobadas INTEGER NOT NULL DEFAULT 0,
    porcentaje_consolidado INTEGER NOT NULL DEFAULT 0,
    approved_ids TEXT NOT NULL DEFAULT '[]',
    current_ids TEXT NOT NULL DEFAULT '[]',
    next_ids TEXT NOT NULL DEFAULT '[]',
    materias_vistas TEXT NOT NULL DEFAULT '[]',
    materias_cursando TEXT NOT NULL DEFAULT '[]',
    materias_solicitadas TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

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

  CREATE TABLE IF NOT EXISTS portal_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_posts_scope ON posts(scope, pinned DESC, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_resources_scope ON resources(scope, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_videos_scope ON videos(scope, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_censo_semestre ON electrica_censo(semestre);
  CREATE INDEX IF NOT EXISTS idx_censo_updated ON electrica_censo(updated_at DESC);
  CREATE INDEX IF NOT EXISTS idx_period_milestones_code ON period_milestones(period_code, position);
  CREATE INDEX IF NOT EXISTS idx_sched_courses_school_period_sem ON schedule_courses(school_id, period_code, semester_num);
  CREATE INDEX IF NOT EXISTS idx_sched_blocks_course ON schedule_course_blocks(course_id, day, start_hour);
`);

const userCount = sqlite.prepare("SELECT COUNT(*) AS count FROM users").get().count;

if (userCount === 0) {
  const now = new Date().toISOString();
  let seed = null;

  if (fs.existsSync(legacyPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(legacyPath, "utf-8"));
      if (Array.isArray(parsed.users) && parsed.users.length > 0) {
        seed = parsed;
        console.log("Migrando datos existentes desde portal-db.json...");
      }
    } catch {
      // ignore invalid legacy file
    }
  }

  if (!seed) {
    const superAdminPassword = process.env.INGEULA_SUPER_ADMIN_PASSWORD || "IngeULA2026!";
    const electricaAdminPassword = process.env.INGEULA_ELECTRICA_ADMIN_PASSWORD || "Electrica2026!";

    seed = {
      users: [
        {
          id: "usr_super_admin",
          name: "Administrador General FI-ULA",
          email: "admin@ingeula.org",
          passwordHash: hashPassword(superAdminPassword),
          role: "super_admin",
          assignedScopes: ["facultad", "sistemas", "electrica", "civil", "mecanica", "quimica", "geologica", "basica"],
          active: true,
          createdAt: now,
        },
        {
          id: "usr_electrica_admin",
          name: "Coordinación Escuela de Eléctrica",
          email: "electrica@ingeula.org",
          passwordHash: hashPassword(electricaAdminPassword),
          role: "school_admin",
          assignedScopes: ["electrica"],
          active: true,
          createdAt: now,
        },
      ],
      posts: [
        {
          id: "post_electrica_welcome",
          scope: "electrica",
          title: "Apertura del espacio digital de la Escuela de Ingeniería Eléctrica",
          category: "Aviso",
          summary:
            "Ya está disponible la sección de Ingeniería Eléctrica en IngeULA para publicar cronogramas, guías de laboratorio, flujogramas de prelaciones y participar en el Censo de Materias.",
          content:
            "La Escuela de Ingeniería Eléctrica de la Facultad de Ingeniería ULA habilita este canal para centralizar información académica relevante para estudiantes de Ciclo Básico y Ciclo Profesional.\n\nA través de esta sección podrás consultar avisos de inscripción, horarios de prácticas de potencia y electrónica, flujogramas actualizados, seminarios técnicos grabados y registrar tu proyección de asignaturas en el Censo de Materias.",
          coverImage: "/images/school-electrica.jpg",
          pinned: true,
          authorId: "usr_electrica_admin",
          authorName: "Coordinación Escuela de Eléctrica",
          createdAt: now,
          updatedAt: now,
        },
        {
          id: "post_facultad_portal",
          scope: "facultad",
          title: "Habilitado el Panel de Administración por Escuelas en IngeULA",
          category: "Noticia",
          summary:
            "Cada escuela de la Facultad de Ingeniería cuenta ahora con gestión independiente de publicaciones, documentos PDF, flujogramas y videos institucionales.",
          content:
            "Como parte de la modernización digital de la Facultad de Ingeniería en el Núcleo La Hechicera, cada escuela podrá designar coordinadores para publicar avisos oficiales, recursos descargables y material de apoyo audiovisual directamente en su sección.",
          coverImage: "/images/hero-campus.jpg",
          pinned: true,
          authorId: "usr_super_admin",
          authorName: "Administrador General FI-ULA",
          createdAt: now,
          updatedAt: now,
        },
      ],
      resources: [
        {
          id: "res_electrica_flujograma_demo",
          scope: "electrica",
          title: "Guía de Referencia — Estructura de la Escuela de Eléctrica",
          resourceType: "Flujograma",
          description:
            "Recurso de referencia publicado desde el panel administrador. Puedes subir aquí el flujograma actualizado de prelaciones (PDF o imagen) cuando lo necesites.",
          fileUrl: "/images/school-electrica.jpg",
          fileName: "referencia-escuela-electrica.jpg",
          fileMime: "image/jpeg",
          isExternal: false,
          authorId: "usr_electrica_admin",
          authorName: "Coordinación Escuela de Eléctrica",
          createdAt: now,
        },
      ],
      videos: [
        {
          id: "vid_electrica_intro",
          scope: "electrica",
          title: "Introducción a Sistemas de Potencia y Automatización",
          category: "Clase Magistral",
          description:
            "Material audiovisual incrustado desde YouTube. Desde el panel administrador puedes agregar charlas, recorridos de laboratorios o clases abiertas pegando cualquier enlace de YouTube.",
          youtubeUrl: "https://www.youtube.com/watch?v=mc979OhitAg",
          youtubeId: "mc979OhitAg",
          authorId: "usr_electrica_admin",
          authorName: "Coordinación Escuela de Eléctrica",
          createdAt: now,
        },
      ],
    };
  }

  const insertUser = sqlite.prepare(
    "INSERT INTO users (id, name, email, password_hash, role, assigned_scopes, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertPost = sqlite.prepare(
    "INSERT INTO posts (id, scope, title, category, summary, content, cover_image, pinned, author_id, author_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertResource = sqlite.prepare(
    "INSERT INTO resources (id, scope, title, resource_type, description, file_url, file_name, file_mime, file_size_bytes, is_external, author_id, author_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertVideo = sqlite.prepare(
    "INSERT INTO videos (id, scope, title, category, description, youtube_url, youtube_id, author_id, author_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );

  const tx = sqlite.transaction(() => {
    for (const u of seed.users || []) {
      insertUser.run(
        u.id,
        u.name,
        u.email.toLowerCase(),
        u.passwordHash,
        u.role,
        JSON.stringify(u.assignedScopes || []),
        u.active ? 1 : 0,
        u.createdAt
      );
    }
    for (const p of seed.posts || []) {
      insertPost.run(
        p.id,
        p.scope,
        p.title,
        p.category,
        p.summary,
        p.content,
        p.coverImage ?? null,
        p.pinned ? 1 : 0,
        p.authorId,
        p.authorName,
        p.createdAt,
        p.updatedAt
      );
    }
    for (const r of seed.resources || []) {
      insertResource.run(
        r.id,
        r.scope,
        r.title,
        r.resourceType,
        r.description,
        r.fileUrl,
        r.fileName,
        r.fileMime,
        r.fileSizeBytes ?? null,
        r.isExternal ? 1 : 0,
        r.authorId,
        r.authorName,
        r.createdAt
      );
    }
    for (const v of seed.videos || []) {
      insertVideo.run(
        v.id,
        v.scope,
        v.title,
        v.category,
        v.description,
        v.youtubeUrl,
        v.youtubeId,
        v.authorId,
        v.authorName,
        v.createdAt
      );
    }
  });
  tx();
}

const stats = {
  users: sqlite.prepare("SELECT COUNT(*) AS c FROM users").get().c,
  posts: sqlite.prepare("SELECT COUNT(*) AS c FROM posts").get().c,
  resources: sqlite.prepare("SELECT COUNT(*) AS c FROM resources").get().c,
  videos: sqlite.prepare("SELECT COUNT(*) AS c FROM videos").get().c,
  electrica_censo: sqlite.prepare("SELECT COUNT(*) AS c FROM electrica_censo").get().c,
  schedule_schools: sqlite.prepare("SELECT COUNT(*) AS c FROM schedule_schools").get().c,
  academic_periods: sqlite.prepare("SELECT COUNT(*) AS c FROM academic_periods").get().c,
  schedule_courses: sqlite.prepare("SELECT COUNT(*) AS c FROM schedule_courses").get().c,
};

sqlite.close();
console.log(`SQLite inicializada correctamente en: ${dbPath}`);
console.log("Registros por tabla:", stats);
