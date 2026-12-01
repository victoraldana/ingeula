import Link from "next/link";
import { Info, ShieldAlert, ArrowRight, FileCheck2 } from "lucide-react";

export function CampusLifeSection() {
  return (
    <section id="acerca" className="bg-[#F4F7FB] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-lg bg-[#001A4D] text-white shadow-2xl">
          <div className="grid lg:grid-cols-12">
            <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-7">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-300">
                <Info className="h-4 w-4" />
                Sobre esta Plataforma · Comunidad FI-ULA
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Una herramienta estudiantil pensada para facilitar tu carrera día a día.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-blue-100/85">
                IngeULA nace como un medio de información, repositorio de escuelas y futura
                ventanilla digital para acercar los procesos académicos y trámites
                estudiantiles de la OREFI a todos los estudiantes de Ingeniería en La
                Hechicera, disponible 24/7.
              </p>

              <div className="mt-6 flex items-start gap-3 rounded-sm border border-white/15 bg-white/10 p-4 text-sm text-blue-100">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                <span>
                  <strong className="font-semibold text-white">
                    No es el portal oficial de la Facultad de Ingeniería ULA:
                  </strong>{" "}
                  es un proyecto de apoyo e información estudiantil independiente.
                </span>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/tramites-orefi"
                  className="inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-sm font-bold text-[#001A4D] transition-colors hover:bg-blue-50"
                >
                  <FileCheck2 className="h-4 w-4 text-[#0039A6]" />
                  Explorar Trámites OREFI 24/7
                </Link>
                <Link
                  href="/escuelas"
                  className="inline-flex items-center gap-2 rounded-sm border border-white/35 bg-white/10 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-[#001A4D]"
                >
                  Ver Repositorio de Escuelas
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="relative min-h-[280px] lg:col-span-5">
              <img
                src="/images/hero-campus.jpg"
                alt="Vista del Núcleo La Hechicera en Mérida, Venezuela"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#001A4D]/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#001A4D]/55 lg:via-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
