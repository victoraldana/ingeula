import Link from "next/link";
import {
  CalendarClock,
  ShieldCheck,
  GitBranch,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { PLANNER_PILLARS } from "@/data/faculty";
import { ENGINEERING_SCHOOLS } from "@/data/schools";

const PILLAR_ICONS = [CalendarClock, ShieldCheck, GitBranch];

export function SchedulePlannerPreviewSection() {
  return (
    <section
      id="herramientas"
      className="relative overflow-hidden bg-[#001A4D] py-20 text-white lg:py-28"
    >
      {/* Subtle grid accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-sm bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-emerald-200 ring-1 ring-emerald-400/30">
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              Herramienta Activa · 7 Escuelas
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Planificador de Horarios y Control de Colisiones.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-blue-100/85">
              Arma tu horario preliminar por escuela y período lectivo, verifica al instante
              que no tengas choques de horario, consulta la programación académica OREFI y
              descarga tu horario en PDF.
            </p>
          </div>
          <Link
            href="/planificador"
            className="inline-flex shrink-0 items-center gap-2 rounded-sm bg-white px-5 py-3 text-sm font-extrabold text-[#001A4D] shadow-sm transition-colors hover:bg-blue-50"
          >
            Abrir Planificador
            <ArrowRight className="h-4 w-4 text-[#0039A6]" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PLANNER_PILLARS.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            return (
              <div
                key={pillar.title}
                className="flex flex-col justify-between rounded-md border border-white/15 bg-white/5 p-7 backdrop-blur-sm transition-all duration-200 hover:border-blue-300/40 hover:bg-white/10"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#0039A6] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-300">
                      {pillar.tag}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold tracking-tight text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-blue-100/80">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-7 border-t border-white/10 pt-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                    {pillar.metric}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Direct jumps to each school's schedule planner section */}
        <div className="mt-12 rounded-md border border-white/15 bg-white/5 p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
                Acceso directo por escuela
              </p>
              <h3 className="mt-1 text-lg font-bold text-white">
                Abre el Planificador de Horarios de tu escuela
              </h3>
            </div>
            <span className="inline-flex w-fit items-center rounded-sm bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200 ring-1 ring-emerald-400/30">
              Activo · SQLite
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-7">
            {ENGINEERING_SCHOOLS.map((school) => (
              <Link
                key={school.slug}
                href={`/escuelas/${school.slug}#planificador-horarios`}
                className="group flex items-center justify-between rounded-sm border border-white/15 bg-[#00143D]/70 px-3.5 py-3 text-left transition-all hover:border-white/50 hover:bg-[#0039A6]"
              >
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-300 group-hover:text-blue-100">
                    {school.code}
                  </span>
                  <span className="mt-0.5 block text-sm font-bold text-white">
                    {school.shortName}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-blue-200 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
              </Link>
            ))}
            <Link
              href="/planificador?school=basica"
              className="group flex items-center justify-between rounded-sm border border-white/15 bg-[#00143D]/70 px-3.5 py-3 text-left transition-all hover:border-white/50 hover:bg-[#0039A6]"
            >
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-300 group-hover:text-blue-100">
                  EBI
                </span>
                <span className="mt-0.5 block text-sm font-bold text-white">
                  Básica
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-blue-200 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
