import Database from "better-sqlite3";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { getStorageRoot } from "./storage";
import type {
  ContentScope,
  ElectricaCensoRecord,
  PortalDatabase,
  PortalPost,
  PortalResource,
  PortalUser,
  PortalVideo,
  PostCategory,
  ResourceType,
  SafePortalUser,
  UserRole,
  VideoCategory,
} from "./types";

declare global {
  // eslint-disable-next-line no-var
  var __ingeulaSqliteDb: Database.Database | undefined;
  // eslint-disable-next-line no-var
  var __ingeulaSqlitePath: string | undefined;
}

export function getSqliteDbPath(): string {
  return path.join(getStorageRoot(), "ingeula.db");
}

function getLegacyJsonDbPath(): string {
  return path.join(getStorageRoot(), "portal-db.json");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(keyHex, "hex");
  if (derivedBuffer.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, keyBuffer);
}

export function toSafeUser(user: PortalUser): SafePortalUser {
  const { passwordHash: _ignored, ...safe } = user;
  void _ignored;
  return safe;
}

function createSeedDatabase(): PortalDatabase {
  const now = new Date().toISOString();

  const superAdminId = "usr_super_admin";
  const electricaAdminId = "usr_electrica_admin";

  const superAdminPassword =
    process.env.INGEULA_SUPER_ADMIN_PASSWORD || "IngeULA2026!";
  const electricaAdminPassword =
    process.env.INGEULA_ELECTRICA_ADMIN_PASSWORD || "Electrica2026!";

  return {
    users: [
      {
        id: superAdminId,
        name: "Administrador General FI-ULA",
        email: "admin@ingeula.org",
        passwordHash: hashPassword(superAdminPassword),
        role: "super_admin",
        assignedScopes: [
          "facultad",
          "sistemas",
          "electrica",
          "civil",
          "mecanica",
          "quimica",
          "geologica",
          "basica",
        ],
        active: true,
        createdAt: now,
      },
      {
        id: electricaAdminId,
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
        title:
          "Apertura del espacio digital de la Escuela de Ingeniería Eléctrica",
        category: "Aviso",
        summary:
          "Ya está disponible la sección de Ingeniería Eléctrica en IngeULA para publicar cronogramas, guías de laboratorio, flujogramas de prelaciones y participar en el Censo de Materias.",
        content:
          "La Escuela de Ingeniería Eléctrica de la Facultad de Ingeniería ULA habilita este canal para centralizar información académica relevante para estudiantes de Ciclo Básico y Ciclo Profesional.\n\nA través de esta sección podrás consultar avisos de inscripción, horarios de prácticas de potencia y electrónica, flujogramas actualizados, seminarios técnicos grabados y registrar tu proyección de asignaturas en el Censo de Materias.",
        coverImage: "/images/school-electrica.jpg",
        pinned: true,
        authorId: electricaAdminId,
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
        authorId: superAdminId,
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
        authorId: electricaAdminId,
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
        authorId: electricaAdminId,
        authorName: "Coordinación Escuela de Eléctrica",
        createdAt: now,
      },
    ],
  };
}

function initSchema(sqlite: Database.Database): void {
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
  `);
}

function writePortalTablesTx(sqlite: Database.Database, data: PortalDatabase): void {
  const insertUser = sqlite.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, assigned_scopes, active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertPost = sqlite.prepare(`
    INSERT INTO posts (id, scope, title, category, summary, content, cover_image, pinned, author_id, author_name, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertResource = sqlite.prepare(`
    INSERT INTO resources (id, scope, title, resource_type, description, file_url, file_name, file_mime, file_size_bytes, is_external, author_id, author_name, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertVideo = sqlite.prepare(`
    INSERT INTO videos (id, scope, title, category, description, youtube_url, youtube_id, author_id, author_name, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tx = sqlite.transaction((dbData: PortalDatabase) => {
    sqlite.exec("DELETE FROM users; DELETE FROM posts; DELETE FROM resources; DELETE FROM videos;");

    for (const u of dbData.users) {
      insertUser.run(
        u.id,
        u.name,
        u.email.toLowerCase(),
        u.passwordHash,
        u.role,
        JSON.stringify(u.assignedScopes),
        u.active ? 1 : 0,
        u.createdAt
      );
    }

    for (const p of dbData.posts) {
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

    for (const r of dbData.resources) {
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

    for (const v of dbData.videos) {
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

  tx(data);
}

function seedIfEmpty(sqlite: Database.Database): void {
  const row = sqlite
    .prepare("SELECT COUNT(*) AS count FROM users")
    .get() as { count: number };

  if (row.count > 0) return;

  const legacyPath = getLegacyJsonDbPath();
  if (fs.existsSync(legacyPath)) {
    try {
      const raw = fs.readFileSync(legacyPath, "utf-8");
      const parsed = JSON.parse(raw) as PortalDatabase;
      if (Array.isArray(parsed.users) && parsed.users.length > 0) {
        writePortalTablesTx(sqlite, {
          users: parsed.users,
          posts: Array.isArray(parsed.posts) ? parsed.posts : [],
          resources: Array.isArray(parsed.resources) ? parsed.resources : [],
          videos: Array.isArray(parsed.videos) ? parsed.videos : [],
        });
        return;
      }
    } catch {
      // Fall through to clean seed if legacy JSON cannot be parsed
    }
  }

  writePortalTablesTx(sqlite, createSeedDatabase());
}

export function getSqlite(): Database.Database {
  const dbPath = getSqliteDbPath();

  if (
    globalThis.__ingeulaSqliteDb &&
    globalThis.__ingeulaSqlitePath === dbPath &&
    globalThis.__ingeulaSqliteDb.open
  ) {
    return globalThis.__ingeulaSqliteDb;
  }

  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("busy_timeout = 5000");
  sqlite.pragma("foreign_keys = ON");

  initSchema(sqlite);
  seedIfEmpty(sqlite);

  globalThis.__ingeulaSqliteDb = sqlite;
  globalThis.__ingeulaSqlitePath = dbPath;

  return sqlite;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  assigned_scopes: string;
  active: number;
  created_at: string;
}

interface PostRow {
  id: string;
  scope: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  cover_image: string | null;
  pinned: number;
  author_id: string;
  author_name: string;
  created_at: string;
  updated_at: string;
}

interface ResourceRow {
  id: string;
  scope: string;
  title: string;
  resource_type: string;
  description: string;
  file_url: string;
  file_name: string;
  file_mime: string;
  file_size_bytes: number | null;
  is_external: number;
  author_id: string;
  author_name: string;
  created_at: string;
}

interface VideoRow {
  id: string;
  scope: string;
  title: string;
  category: string;
  description: string;
  youtube_url: string;
  youtube_id: string;
  author_id: string;
  author_name: string;
  created_at: string;
}

interface ElectricaCensoRow {
  cedula: string;
  nombre: string;
  semestre: string;
  correo: string;
  telefono: string;
  uc_aprobadas: number;
  uc_cursando: number;
  uc_solicitadas: number;
  materias_regulares_aprobadas: number;
  porcentaje_consolidado: number;
  approved_ids: string;
  current_ids: string;
  next_ids: string;
  materias_vistas: string;
  materias_cursando: string;
  materias_solicitadas: string;
  created_at: string;
  updated_at: string;
}

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function mapUserRow(row: UserRow): PortalUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role as UserRole,
    assignedScopes: safeJsonArray(row.assigned_scopes) as ContentScope[],
    active: row.active === 1,
    createdAt: row.created_at,
  };
}

function mapPostRow(row: PostRow): PortalPost {
  return {
    id: row.id,
    scope: row.scope as ContentScope,
    title: row.title,
    category: row.category as PostCategory,
    summary: row.summary,
    content: row.content,
    coverImage: row.cover_image ?? undefined,
    pinned: row.pinned === 1,
    authorId: row.author_id,
    authorName: row.author_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapResourceRow(row: ResourceRow): PortalResource {
  return {
    id: row.id,
    scope: row.scope as ContentScope,
    title: row.title,
    resourceType: row.resource_type as ResourceType,
    description: row.description,
    fileUrl: row.file_url,
    fileName: row.file_name,
    fileMime: row.file_mime,
    fileSizeBytes: row.file_size_bytes ?? undefined,
    isExternal: row.is_external === 1,
    authorId: row.author_id,
    authorName: row.author_name,
    createdAt: row.created_at,
  };
}

function mapVideoRow(row: VideoRow): PortalVideo {
  return {
    id: row.id,
    scope: row.scope as ContentScope,
    title: row.title,
    category: row.category as VideoCategory,
    description: row.description,
    youtubeUrl: row.youtube_url,
    youtubeId: row.youtube_id,
    authorId: row.author_id,
    authorName: row.author_name,
    createdAt: row.created_at,
  };
}

function mapCensoRow(row: ElectricaCensoRow): ElectricaCensoRecord {
  return {
    timestamp: row.created_at,
    updatedAt: row.updated_at,
    estudiante: {
      cedula: row.cedula,
      nombre: row.nombre,
      semestre: row.semestre,
      correo: row.correo,
      telefono: row.telefono,
    },
    avance: {
      ucAprobadas: row.uc_aprobadas,
      ucCursando: row.uc_cursando,
      ucSolicitadas: row.uc_solicitadas,
      materiasRegularesAprobadas: row.materias_regulares_aprobadas,
      porcentajeConsolidado: row.porcentaje_consolidado,
    },
    approvedIds: safeJsonArray(row.approved_ids),
    currentIds: safeJsonArray(row.current_ids),
    nextIds: safeJsonArray(row.next_ids),
    materiasVistas: safeJsonArray(row.materias_vistas),
    materiasCursando: safeJsonArray(row.materias_cursando),
    materiasSolicitadasProximoSemestre: safeJsonArray(row.materias_solicitadas),
  };
}

export function getUserByEmail(email: string): PortalUser | null {
  const sqlite = getSqlite();
  const row = sqlite
    .prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1")
    .get(email.trim()) as UserRow | undefined;
  return row ? mapUserRow(row) : null;
}

export function getUserById(id: string): PortalUser | null {
  const sqlite = getSqlite();
  const row = sqlite
    .prepare("SELECT * FROM users WHERE id = ? LIMIT 1")
    .get(id) as UserRow | undefined;
  return row ? mapUserRow(row) : null;
}

export function readDatabase(): PortalDatabase {
  const sqlite = getSqlite();

  const users = (
    sqlite.prepare("SELECT * FROM users ORDER BY created_at ASC").all() as UserRow[]
  ).map(mapUserRow);

  const posts = (
    sqlite
      .prepare("SELECT * FROM posts ORDER BY created_at DESC")
      .all() as PostRow[]
  ).map(mapPostRow);

  const resources = (
    sqlite
      .prepare("SELECT * FROM resources ORDER BY created_at DESC")
      .all() as ResourceRow[]
  ).map(mapResourceRow);

  const videos = (
    sqlite
      .prepare("SELECT * FROM videos ORDER BY created_at DESC")
      .all() as VideoRow[]
  ).map(mapVideoRow);

  return { users, posts, resources, videos };
}

export function writeDatabase(db: PortalDatabase): void {
  const sqlite = getSqlite();
  writePortalTablesTx(sqlite, db);
}

export function getScopeContent(scope: ContentScope): {
  posts: PortalPost[];
  resources: PortalResource[];
  videos: PortalVideo[];
} {
  const sqlite = getSqlite();

  const posts = (
    sqlite
      .prepare(
        "SELECT * FROM posts WHERE scope = ? ORDER BY pinned DESC, created_at DESC"
      )
      .all(scope) as PostRow[]
  ).map(mapPostRow);

  const resources = (
    sqlite
      .prepare("SELECT * FROM resources WHERE scope = ? ORDER BY created_at DESC")
      .all(scope) as ResourceRow[]
  ).map(mapResourceRow);

  const videos = (
    sqlite
      .prepare("SELECT * FROM videos WHERE scope = ? ORDER BY created_at DESC")
      .all(scope) as VideoRow[]
  ).map(mapVideoRow);

  return { posts, resources, videos };
}

export function listElectricaCensoRecords(): ElectricaCensoRecord[] {
  const sqlite = getSqlite();
  const rows = sqlite
    .prepare("SELECT * FROM electrica_censo ORDER BY updated_at DESC")
    .all() as ElectricaCensoRow[];
  return rows.map(mapCensoRow);
}

export function countElectricaCensoRecords(): number {
  const sqlite = getSqlite();
  const row = sqlite
    .prepare("SELECT COUNT(*) AS count FROM electrica_censo")
    .get() as { count: number };
  return row.count;
}

export function getElectricaCensoRecord(
  cedula: string
): ElectricaCensoRecord | null {
  const sqlite = getSqlite();
  const row = sqlite
    .prepare("SELECT * FROM electrica_censo WHERE UPPER(cedula) = UPPER(?) LIMIT 1")
    .get(cedula.trim()) as ElectricaCensoRow | undefined;
  return row ? mapCensoRow(row) : null;
}

export function upsertElectricaCensoRecord(
  record: ElectricaCensoRecord
): ElectricaCensoRecord {
  const sqlite = getSqlite();
  const cedula = record.estudiante.cedula.trim().toUpperCase();
  const now = new Date().toISOString();

  const existing = sqlite
    .prepare("SELECT created_at FROM electrica_censo WHERE cedula = ?")
    .get(cedula) as { created_at: string } | undefined;

  const createdAt = existing?.created_at || record.timestamp || now;

  sqlite
    .prepare(
      `
      INSERT INTO electrica_censo (
        cedula, nombre, semestre, correo, telefono,
        uc_aprobadas, uc_cursando, uc_solicitadas,
        materias_regulares_aprobadas, porcentaje_consolidado,
        approved_ids, current_ids, next_ids,
        materias_vistas, materias_cursando, materias_solicitadas,
        created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?
      )
      ON CONFLICT(cedula) DO UPDATE SET
        nombre = excluded.nombre,
        semestre = excluded.semestre,
        correo = excluded.correo,
        telefono = excluded.telefono,
        uc_aprobadas = excluded.uc_aprobadas,
        uc_cursando = excluded.uc_cursando,
        uc_solicitadas = excluded.uc_solicitadas,
        materias_regulares_aprobadas = excluded.materias_regulares_aprobadas,
        porcentaje_consolidado = excluded.porcentaje_consolidado,
        approved_ids = excluded.approved_ids,
        current_ids = excluded.current_ids,
        next_ids = excluded.next_ids,
        materias_vistas = excluded.materias_vistas,
        materias_cursando = excluded.materias_cursando,
        materias_solicitadas = excluded.materias_solicitadas,
        updated_at = excluded.updated_at
    `
    )
    .run(
      cedula,
      record.estudiante.nombre,
      record.estudiante.semestre,
      record.estudiante.correo,
      record.estudiante.telefono,
      record.avance.ucAprobadas,
      record.avance.ucCursando,
      record.avance.ucSolicitadas,
      record.avance.materiasRegularesAprobadas,
      record.avance.porcentajeConsolidado,
      JSON.stringify(record.approvedIds),
      JSON.stringify(record.currentIds),
      JSON.stringify(record.nextIds),
      JSON.stringify(record.materiasVistas),
      JSON.stringify(record.materiasCursando),
      JSON.stringify(record.materiasSolicitadasProximoSemestre),
      createdAt,
      now
    );

  return getElectricaCensoRecord(cedula)!;
}

export function deleteElectricaCensoRecord(cedula: string): boolean {
  const sqlite = getSqlite();
  const result = sqlite
    .prepare("DELETE FROM electrica_censo WHERE UPPER(cedula) = UPPER(?)")
    .run(cedula.trim());
  return result.changes > 0;
}

const ELECTRICA_ALLOW_EDIT_KEY = "electrica_censo_allow_edit";

export function getElectricaCensoAllowEdit(): boolean {
  const sqlite = getSqlite();
  const row = sqlite
    .prepare("SELECT value FROM portal_settings WHERE key = ? LIMIT 1")
    .get(ELECTRICA_ALLOW_EDIT_KEY) as { value: string } | undefined;
  if (!row) return true;
  return row.value !== "false";
}

export function setElectricaCensoAllowEdit(allowEdit: boolean): boolean {
  const sqlite = getSqlite();
  const now = new Date().toISOString();
  sqlite
    .prepare(
      `
      INSERT INTO portal_settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = excluded.updated_at
    `
    )
    .run(ELECTRICA_ALLOW_EDIT_KEY, allowEdit ? "true" : "false", now);
  return allowEdit;
}
