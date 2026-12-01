"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Zap,
  Building2,
  Cog,
  FlaskConical,
  Mountain,
  Layers,
  CalendarClock,
} from "lucide-react";
import { ENGINEERING_SCHOOLS, type SchoolSlug } from "@/data/schools";

const SCHOOL_ICONS: Record<SchoolSlug, typeof Cpu> = {
  sistemas: Cpu,
  electrica: Zap,
  civil: Building2,
  mecanica: Cog,
  quimica: FlaskConical,
  geologica: Mountain,
};

export function SchoolsShowcase() {
  const [selectedSlug, setSelectedSlug] = useState<SchoolSlug | "all">("all");

  const visibleSchools =
    selectedSlug === "all"
      ? ENGINEERING_SCHOOLS
      : ENGINEERING_SCHOOLS.filter((s) => s.slug === selectedSlug);

  return (
    <section id="escuelas" className="bg-[#F4F7FB] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0039A6]">
              <Layers className="h-4 w-4" />
              Repositorio Estudiantil · 6 Escuelas
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#001A4D] sm:text-4xl">
              Espacios y Repositorios por Escuela
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Cada escuela cuenta con su propio espacio para centralizar flujogramas,
              documentos PDF, avisos relevantes, videos de apoyo y su sección dedicada al
              futuro Planificador de Horarios.
            </p>
          </div>

          <Link
            href="/escuelas"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#0039A6] transition-colors hover:text-[#001A4D]"
          >
            Ver directorio completo de escuelas
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Interactive School Filter Tabs */}
        <div className="mt-10 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSlug("all")}
            className={`rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
              selectedSlug === "all"
                ? "bg-[#0039A6] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-[#0039A6] hover:text-[#0039A6]"
            }`}
          >
            Todas ({ENGINEERING_SCHOOLS.length})
          </button>
          {ENGINEERING_SCHOOLS.map((school) => (
            <button
              key={school.slug}
              type="button"
              onClick={() => setSelectedSlug(school.slug)}
              className={`rounded-sm px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                selectedSlug === school.slug
                  ? "bg-[#0039A6] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-[#0039A6] hover:text-[#0039A6]"
              }`}
            >
              {school.shortName}
            </button>
          ))}
        </div>

        {/* Modular Cards Grid */}
        <div
          className={`mt-8 grid gap-7 ${
            selectedSlug === "all"
              ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "grid-cols-1 lg:grid-cols-1"
          }`}
        >
          {visibleSchools.map((school) => {
            const Icon = SCHOOL_ICONS[school.slug];
            const isSingleFocus = selectedSlug !== "all";

            return (
              <article
                key={school.slug}
                className={`group overflow-hidden rounded-md border border-slate-200/90 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#0039A6]/35 hover:shadow-xl ${
                  isSingleFocus ? "grid lg:grid-cols-12" : "flex flex-col"
                }`}
              >
                {/* School Photo */}
                <div
                  className={`relative overflow-hidden bg-slate-900 ${
                    isSingleFocus ? "lg:col-span-5" : "aspect-[16/10]"
                  }`}
                >
                  <img
                    src={school.image}
                    alt={school.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#001A4D]/75 via-[#001A4D]/15 to-transparent" />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-sm bg-white/95 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0039A6] shadow-sm">
                    <Icon className="h-3.5 w-3.5" />
                    {school.code}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-medium text-blue-100">
                    <span>Repositorio + Horarios</span>
                    <span className="rounded bg-white/15 px-2 py-0.5 backdrop-blur-sm">
                      {school.duration}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div
                  className={`flex flex-1 flex-col p-6 ${
                    isSingleFocus ? "lg:col-span-7 lg:p-8" : ""
                  }`}
                >
                  <h3 className="text-xl font-bold tracking-tight text-[#001A4D] transition-colors group-hover:text-[#0039A6]">
                    {school.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {school.tagline}
                  </p>

                  {/* Available & Upcoming Highlights */}
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    <span className="rounded-sm bg-[#EBF2FF] px-2.5 py-1 text-[11px] font-semibold text-[#0039A6]">
                      Avisos y Flujogramas
                    </span>
                    <span className="rounded-sm bg-[#F4F7FB] px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      PDFs y Videos
                    </span>
                    <span className="rounded-sm bg-[#F4F7FB] px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      Planificador (Próx.)
                    </span>
                  </div>

                  {/* Footer CTAs */}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <Link
                      href={`/escuelas/${school.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#0039A6] transition-colors hover:text-[#001A4D]"
                    >
                      Entrar al repositorio
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>

                    <Link
                      href={`/escuelas/${school.slug}#planificador-horarios`}
                      className="inline-flex items-center gap-1.5 rounded-sm bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#EBF2FF] hover:text-[#0039A6]"
                    >
                      <CalendarClock className="h-3.5 w-3.5" />
                      Horarios
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Student Platform Callout Banner */}
          {selectedSlug === "all" && (
            <div className="flex flex-col justify-between gap-6 rounded-md bg-gradient-to-br from-[#001A4D] via-[#002B7F] to-[#0039A6] p-7 text-white shadow-lg md:col-span-2 lg:col-span-3 lg:flex-row lg:items-center lg:p-8">
              <div className="max-w-3xl">
                <span className="inline-block rounded-sm bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-100">
                  Ecosistema Estudiantil Modular
                </span>
                <h3 className="mt-3 text-2xl font-extrabold leading-snug tracking-tight">
                  Un solo lugar para recursos por escuela, trámites OREFI y horarios.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-blue-100/90">
                  Cada escuela cuenta con administradores propios para publicar avisos,
                  subir flujogramas/PDFs y videos, y prepara el terreno para el
                  Planificador de Horarios y las solicitudes digitales OREFI 24/7.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href="/tramites-orefi"
                  className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-3 text-sm font-bold text-[#001A4D] transition-colors hover:bg-blue-50"
                >
                  Ver Trámites OREFI
                  <ArrowRight className="h-4 w-4 text-[#0039A6]" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
