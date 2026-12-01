import Link from "next/link";
import { MapPin, Mail, Info, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ENGINEERING_SCHOOLS } from "@/data/schools";

export function Footer() {
  return (
    <footer id="contacto" className="bg-[#04122B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Student Platform Identity */}
          <div className="lg:col-span-4">
            <BrandLogo variant="light" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-blue-100/75">
              Plataforma estudiantil de información, repositorio de escuelas, trámites
              OREFI 24/7 (en proyección) y herramientas de planificación de horarios para
              la comunidad de Ingeniería ULA.
            </p>
            <div className="mt-5 rounded-sm border border-blue-400/20 bg-white/5 p-3.5 text-xs leading-relaxed text-blue-100/80">
              <p className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                <span>
                  <strong className="font-semibold text-white">Aviso importante:</strong>{" "}
                  IngeULA es una herramienta independiente de apoyo estudiantil y{" "}
                  <strong>no es el portal oficial</strong> de la Facultad de Ingeniería ni
                  sustituye los canales institucionales de la ULA.
                </span>
              </p>
            </div>
            <div className="mt-5 space-y-2.5 text-sm text-blue-100/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>
                  Comunidad del Núcleo La Hechicera, Mérida, Estado Mérida, Venezuela.
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blue-400" />
                <span>contacto@ingeula.org</span>
              </p>
            </div>
          </div>

          {/* Escuelas */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-blue-300">
              Repositorio por Escuela
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {ENGINEERING_SCHOOLS.map((school) => (
                <li key={school.slug}>
                  <Link
                    href={`/escuelas/${school.slug}`}
                    className="inline-flex items-center gap-1.5 text-blue-100/80 transition-colors hover:text-white"
                  >
                    <span>
                      Ingeniería {school.slug === "sistemas" ? "de Sistemas" : school.shortName}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Servicios y Herramientas */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-blue-300">
              Trámites y Herramientas
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-blue-100/80">
              <li>
                <Link href="/tramites-orefi" className="transition-colors hover:text-white">
                  Trámites OREFI 24/7 (Proyectado)
                </Link>
              </li>
              <li>
                <Link href="/#herramientas" className="transition-colors hover:text-white">
                  Planificador de Horarios
                </Link>
              </li>
              <li>
                <Link href="/escuelas" className="transition-colors hover:text-white">
                  Directorio de Escuelas
                </Link>
              </li>
              <li>
                <Link href="/#noticias" className="transition-colors hover:text-white">
                  Cartelera y Avisos
                </Link>
              </li>
              <li>
                <Link href="/#acerca" className="transition-colors hover:text-white">
                  Sobre IngeULA
                </Link>
              </li>
            </ul>
          </div>

          {/* Gestión */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-blue-300">
              Accesos
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-blue-100/80">
              <li>
                <Link
                  href="/escuelas/sistemas#planificador-horarios"
                  className="transition-colors hover:text-white"
                >
                  Horarios EIS
                </Link>
              </li>
              <li>
                <Link
                  href="/escuelas/electrica#planificador-horarios"
                  className="transition-colors hover:text-white"
                >
                  Horarios EIE
                </Link>
              </li>
              <li>
                <Link
                  href="/escuelas/civil#planificador-horarios"
                  className="transition-colors hover:text-white"
                >
                  Horarios EIC
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition-colors hover:text-white">
                  Panel Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-blue-100/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} IngeULA · Plataforma estudiantil de trámites,
            información y repositorio para Ingeniería ULA (sitio no oficial).
          </p>
          <p className="text-blue-200/70">
            Hecho para estudiantes de Ingeniería · La Hechicera, Mérida
          </p>
        </div>
      </div>
    </footer>
  );
}
