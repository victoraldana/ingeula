"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Search,
  Menu,
  X,
  ArrowRight,
  Cpu,
  Zap,
  Building2,
  Cog,
  FlaskConical,
  Mountain,
  Info,
  FileCheck2,
  CalendarClock,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ENGINEERING_SCHOOLS, type SchoolSlug } from "@/data/schools";
import { OREFI_PROCEDURES } from "@/data/orefi";

const SCHOOL_ICONS: Record<SchoolSlug, typeof Cpu> = {
  sistemas: Cpu,
  electrica: Zap,
  civil: Building2,
  mecanica: Cog,
  quimica: FlaskConical,
  geologica: Mountain,
};

export function Header() {
  const pathname = usePathname();
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMegaMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredSchools = ENGINEERING_SCHOOLS.filter((school) => {
    if (!normalizedQuery) return true;
    return (
      school.name.toLowerCase().includes(normalizedQuery) ||
      school.shortName.toLowerCase().includes(normalizedQuery) ||
      school.tagline.toLowerCase().includes(normalizedQuery) ||
      school.focusAreas.some((area) => area.toLowerCase().includes(normalizedQuery)) ||
      school.departments.some((dep) => dep.name.toLowerCase().includes(normalizedQuery))
    );
  });

  const filteredProcedures = OREFI_PROCEDURES.filter((proc) => {
    if (!normalizedQuery) return true;
    return (
      proc.title.toLowerCase().includes(normalizedQuery) ||
      proc.category.toLowerCase().includes(normalizedQuery) ||
      proc.currentProcess.toLowerCase().includes(normalizedQuery) ||
      proc.projectedDigitalFlow.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Student Platform Utility Bar */}
      <div className="bg-[#001A4D] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-blue-100/90">
            <Info className="h-3.5 w-3.5 shrink-0 text-blue-300" />
            <span className="truncate">
              Plataforma estudiantil de trámites y repositorio · Comunidad Ingeniería ULA (sitio no oficial)
            </span>
          </div>
          <nav
            aria-label="Accesos rápidos estudiantiles"
            className="hidden shrink-0 items-center gap-5 text-blue-100/85 md:flex"
          >
            <Link href="/tramites-orefi" className="transition-colors hover:text-white">
              OREFI 24/7
            </Link>
            <Link href="/planificador" className="transition-colors hover:text-white">
              Planificador
            </Link>
            <Link href="/#acerca" className="transition-colors hover:text-white">
              Acerca de IngeULA
            </Link>
            <Link
              href="/admin"
              className="rounded-sm bg-white/10 px-2.5 py-0.5 font-semibold text-white transition-colors hover:bg-white/20"
            >
              Panel Admin
            </Link>
          </nav>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div
        ref={menuRef}
        className={`relative border-b bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
          scrolled ? "border-slate-200/90 shadow-md" : "border-slate-200/70"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo variant="dark" />

          {/* Desktop Navigation */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-1 lg:flex"
          >
            <button
              type="button"
              onClick={() => setMegaMenuOpen((prev) => !prev)}
              aria-expanded={megaMenuOpen}
              className={`inline-flex items-center gap-1.5 rounded-sm px-4 py-2.5 text-sm font-semibold transition-colors ${
                megaMenuOpen || pathname.startsWith("/escuelas")
                  ? "bg-[#EBF2FF] text-[#0039A6]"
                  : "text-slate-800 hover:bg-slate-100 hover:text-[#0039A6]"
              }`}
            >
              Escuelas
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  megaMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <Link
              href="/tramites-orefi"
              className={`rounded-sm px-4 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/tramites-orefi")
                  ? "bg-[#EBF2FF] text-[#0039A6]"
                  : "text-slate-800 hover:bg-slate-100 hover:text-[#0039A6]"
              }`}
            >
              Trámites OREFI
            </Link>
            <Link
              href="/planificador"
              className={`rounded-sm px-4 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/planificador")
                  ? "bg-[#EBF2FF] text-[#0039A6]"
                  : "text-slate-800 hover:bg-slate-100 hover:text-[#0039A6]"
              }`}
            >
              Planificador
            </Link>
            <Link
              href="/#noticias"
              className="rounded-sm px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 hover:text-[#0039A6]"
            >
              Cartelera
            </Link>
            <Link
              href="/#acerca"
              className="rounded-sm px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 hover:text-[#0039A6]"
            >
              Sobre IngeULA
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar escuelas o trámites"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-slate-200 text-slate-700 transition-colors hover:border-[#0039A6] hover:text-[#0039A6]"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              href="/tramites-orefi"
              className="hidden items-center gap-2 rounded-sm bg-[#0039A6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#002B7F] sm:inline-flex"
            >
              Trámites 24/7
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Abrir menú de navegación"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-slate-200 text-slate-800 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Mega-Menu for Escuelas */}
        {megaMenuOpen && (
          <div className="hidden border-t border-slate-200 bg-white shadow-xl lg:block">
            <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-8 py-8">
              <div className="col-span-4 flex flex-col justify-between border-r border-slate-100 pr-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#0039A6]">
                    Repositorio y Herramientas
                  </span>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#001A4D]">
                    Espacios por Escuela ({ENGINEERING_SCHOOLS.length})
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Accede al repositorio de flujogramas, PDFs, comunicados, videos y a la
                    sección de Planificador de Horarios de tu escuela.
                  </p>
                </div>
                <div className="mt-6 space-y-2">
                  <Link
                    href="/escuelas"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#0039A6] hover:underline"
                  >
                    Ver directorio completo de escuelas
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="col-span-8 grid grid-cols-2 gap-3">
                {ENGINEERING_SCHOOLS.map((school) => {
                  const Icon = SCHOOL_ICONS[school.slug];
                  return (
                    <div
                      key={school.slug}
                      className="group flex flex-col justify-between rounded-md border border-transparent p-3.5 transition-all hover:border-slate-200 hover:bg-[#F4F7FB]"
                    >
                      <Link
                        href={`/escuelas/${school.slug}`}
                        className="flex items-start gap-3.5"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#EBF2FF] text-[#0039A6] transition-colors group-hover:bg-[#0039A6] group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#001A4D] group-hover:text-[#0039A6]">
                              Ingeniería {school.slug === "sistemas" ? "de Sistemas" : school.shortName}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                              {school.code}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                            {school.tagline}
                          </p>
                        </div>
                      </Link>
                      <div className="mt-2.5 flex flex-wrap items-center gap-3 pl-[54px] text-[11px] font-semibold">
                        <Link
                          href={`/escuelas/${school.slug}`}
                          className="text-[#0039A6] hover:underline"
                        >
                          Repositorio
                        </Link>
                        {school.slug === "electrica" && (
                          <>
                            <span className="text-slate-300">•</span>
                            <Link
                              href="/escuelas/electrica/censo"
                              className="font-bold text-emerald-700 hover:underline"
                            >
                              Censo de Materias
                            </Link>
                          </>
                        )}
                        <span className="text-slate-300">•</span>
                        <Link
                          href={`/escuelas/${school.slug}#planificador-horarios`}
                          className="inline-flex items-center gap-1 text-slate-600 hover:text-[#0039A6]"
                        >
                          <CalendarClock className="h-3 w-3" />
                          Planificador
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-6 pt-4 shadow-lg lg:hidden">
            <div className="space-y-1">
              <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0039A6]">
                Repositorio por Escuela
              </p>
              {ENGINEERING_SCHOOLS.map((school) => {
                const Icon = SCHOOL_ICONS[school.slug];
                return (
                  <Link
                    key={school.slug}
                    href={`/escuelas/${school.slug}`}
                    className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-[#F4F7FB] hover:text-[#0039A6]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#0039A6]" />
                      {school.name}
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/tramites-orefi"
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Trámites OREFI
                </Link>
                <Link
                  href="/planificador"
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Planificador
                </Link>
                <Link
                  href="/#noticias"
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cartelera
                </Link>
                <Link
                  href="/#acerca"
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Sobre IngeULA
                </Link>
              </div>
              <Link
                href="/tramites-orefi"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-sm bg-[#0039A6] px-4 py-3 text-sm font-semibold text-white"
              >
                Ir a Trámites OREFI 24/7
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/admin"
                className="mt-2 flex w-full items-center justify-center rounded-sm border border-slate-200 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                Panel Administrador
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Quick Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#001A4D]/60 px-4 pt-20 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Buscador de IngeULA"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-md bg-white shadow-2xl">
            <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
              <Search className="h-5 w-5 text-[#0039A6]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar escuela, trámite OREFI, constancia, prelación..."
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Cerrar búsqueda"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-96 space-y-5 overflow-y-auto p-4">
              <div>
                <p className="mb-2.5 px-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                  Escuelas y Repositorios ({filteredSchools.length})
                </p>
                {filteredSchools.length === 0 ? (
                  <p className="px-2 py-3 text-sm text-slate-500">
                    Sin escuelas coincidentes.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {filteredSchools.map((school) => (
                      <Link
                        key={school.slug}
                        href={`/escuelas/${school.slug}`}
                        className="flex items-center justify-between rounded-md px-3 py-2.5 transition-colors hover:bg-[#F4F7FB]"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#001A4D]">
                            {school.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            Repositorio, flujogramas y planificador de horarios ({school.code})
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#0039A6]" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="mb-2.5 px-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                  Trámites OREFI Proyectados ({filteredProcedures.length})
                </p>
                {filteredProcedures.length === 0 ? (
                  <p className="px-2 py-3 text-sm text-slate-500">
                    Sin trámites coincidentes.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {filteredProcedures.map((proc) => (
                      <Link
                        key={proc.id}
                        href={`/tramites-orefi#${proc.id}`}
                        className="flex items-center justify-between rounded-md px-3 py-2.5 transition-colors hover:bg-[#F4F7FB]"
                      >
                        <div className="flex items-start gap-2.5">
                          <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0039A6]" />
                          <div>
                            <p className="text-sm font-bold text-[#001A4D]">
                              {proc.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">
                              {proc.category}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#0039A6]" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
